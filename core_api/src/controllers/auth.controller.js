const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const prisma = require('../config/db');
const env = require('../config/env');
const { hashPassword, comparePassword } = require('../utils/password');
const {
  generateOtp,
  sendOtpEmail,
  sendPasswordResetOtpEmail,
} = require('../utils/mailer');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  signPasswordResetToken,
  verifyPasswordResetToken,
} = require('../utils/jwt');
const {
  signupSchema,
  signinSchema,
  refreshSchema,
  googleAuthSchema,
  verifyOtpSchema,
  resendOtpSchema,
  forgotPasswordRequestOtpSchema,
  forgotPasswordVerifyOtpSchema,
  forgotPasswordResetSchema,
} = require('../validators/auth.validator');

const OTP_EXPIRY_MINUTES = 10;

function passwordFingerprint(passwordHash) {
  return crypto
    .createHash('sha256')
    .update(passwordHash || 'NO_PASSWORD')
    .digest('hex')
    .slice(0, 16);
}

const googleClient = new OAuth2Client();

function buildTokenPair(user) {
  const payload = { sub: user.id, role: user.role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

function sanitizeUser(user) {
  const {
    passwordHash: _p,
    refreshTokenHash: _r,
    otpHash: _o,
    otpExpiresAt: _e,
    ...safeUser
  } = user;
  return safeUser;
}

async function signup(req, res, next) {
  try {
    const data = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await hashPassword(data.password);
    const otp = generateOtp();
    const otpHash = await hashPassword(otp);
    const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: data.role,
          isEmailVerified: false,
          otpHash,
          otpExpiresAt,
        },
      });

      if (data.role === 'PATIENT') {
        await tx.patientProfile.create({
          data: {
            userId: createdUser.id,
            fullName: data.fullName,
            phone: data.phone,
            age: data.age,
            pregnancyWeek: data.pregnancyWeek,
          },
        });
      } else {
        await tx.doctorProfile.create({
          data: {
            userId: createdUser.id,
            fullName: data.fullName,
            phone: data.phone,
            specialization: data.specialization,
            experienceYears: data.experienceYears,
            bio: data.bio,
          },
        });
      }

      return tx.user.findUnique({
        where: { id: createdUser.id },
        include: { patientProfile: true, doctorProfile: true },
      });
    });

    await sendOtpEmail(user.email, otp);

    return res.status(201).json({
      message: 'Verification code sent to your email',
      requiresOtp: true,
      email: user.email,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      ...(user.role === 'DOCTOR'
        ? { nextStep: 'UPLOAD_VERIFICATION_DOCS' }
        : {}),
    });
  } catch (err) {
    return next(err);
  }
}

async function signin(req, res, next) {
  try {
    const data = signinSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { patientProfile: true, doctorProfile: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.passwordHash) {
      return res.status(400).json({
        error: 'This account uses Google Sign-In. Please continue with Google.',
      });
    }

    if (!(await comparePassword(data.password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        error: 'Your account has been blocked by an admin',
      });
    }

    if (user.authProvider !== 'GOOGLE' && !user.isEmailVerified) {
      return res.status(403).json({
        error: 'Please verify your email with the OTP sent to your inbox',
        requiresOtp: true,
        email: user.email,
      });
    }

    const tokens = buildTokenPair(user);
    const refreshTokenHash = await hashPassword(tokens.refreshToken);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash },
    });

    const nextStep =
      user.role === 'DOCTOR' &&
      user.doctorProfile?.verificationStatus === 'DOCUMENTS_REQUIRED'
        ? 'UPLOAD_VERIFICATION_DOCS'
        : null;

    return res.json({
      user: sanitizeUser(user),
      ...tokens,
      ...(nextStep ? { nextStep } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
    });

    if (
      !user ||
      !user.refreshTokenHash ||
      !(await comparePassword(refreshToken, user.refreshTokenHash))
    ) {
      return res.status(401).json({ error: 'Refresh token revoked or invalid' });
    }

    const tokens = buildTokenPair(user);
    const newRefreshHash = await hashPassword(tokens.refreshToken);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash: newRefreshHash },
    });

    return res.json(tokens);
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { refreshTokenHash: null },
    });
    return res.json({ message: 'Logged out successfully' });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { patientProfile: true, doctorProfile: true },
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

async function requestPasswordResetOtp(req, res, next) {
  try {
    const data = forgotPasswordRequestOtpSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true, email: true, isActive: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'No account found with this email' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        error: 'Your account has been blocked by an admin',
      });
    }

    const otp = generateOtp();
    const otpHash = await hashPassword(otp);
    const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { otpHash, otpExpiresAt },
    });

    await sendPasswordResetOtpEmail(user.email, otp);

    return res.json({
      message: 'Password reset code sent to your email',
      email: user.email,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    });
  } catch (err) {
    return next(err);
  }
}

async function verifyPasswordResetOtp(req, res, next) {
  try {
    const data = forgotPasswordVerifyOtpSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: {
        id: true,
        email: true,
        isActive: true,
        passwordHash: true,
        otpHash: true,
        otpExpiresAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'No account found with this email' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        error: 'Your account has been blocked by an admin',
      });
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({
        error: 'No active reset code found. Please request a new code.',
      });
    }

    if (user.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        error: 'Reset code has expired. Please request a new code.',
        expired: true,
      });
    }

    const isMatch = await comparePassword(data.otp, user.otpHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid reset code' });
    }

    // Clear OTP immediately so it cannot be reused
    await prisma.user.update({
      where: { id: user.id },
      data: { otpHash: null, otpExpiresAt: null },
    });

    const resetToken = signPasswordResetToken({
      sub: user.id,
      email: user.email,
      fp: passwordFingerprint(user.passwordHash),
    });

    return res.json({
      message: 'OTP verified. You can now set a new password.',
      resetToken,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    });
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const data = forgotPasswordResetSchema.parse(req.body);

    let decoded;
    try {
      decoded = verifyPasswordResetToken(data.resetToken);
    } catch {
      return res.status(401).json({
        error: 'Invalid or expired reset token. Please verify OTP again.',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        isActive: true,
        passwordHash: true,
        authProvider: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Account not found' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        error: 'Your account has been blocked by an admin',
      });
    }

    if (decoded.fp !== passwordFingerprint(user.passwordHash)) {
      return res.status(401).json({
        error: 'This reset token has already been used. Please request a new OTP.',
      });
    }

    const passwordHash = await hashPassword(data.newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        refreshTokenHash: null,
        otpHash: null,
        otpExpiresAt: null,
        ...(user.authProvider === 'GOOGLE' ? { authProvider: 'BOTH' } : {}),
      },
    });

    return res.json({
      message: 'Password reset successfully. Please sign in with your new password.',
    });
  } catch (err) {
    return next(err);
  }
}

async function googleAuth(req, res, next) {
  try {
    const data = googleAuthSchema.parse(req.body);

    const audiences = [
      env.google.patientWebClientId,
      env.google.doctorWebClientId,
    ].filter(Boolean);

    if (audiences.length === 0) {
      return res.status(500).json({
        error: 'Google OAuth client IDs are not configured on server',
      });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: data.idToken,
        audience: audiences,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ error: 'Invalid Google token' });
    }

    if (!payload || !payload.email) {
      return res.status(401).json({ error: 'Google account email not found' });
    }

    const email = payload.email.toLowerCase().trim();
    const googleId = payload.sub;
    const fullName = payload.name || email.split('@')[0];

    let user = await prisma.user.findUnique({
      where: { email },
      include: { patientProfile: true, doctorProfile: true },
    });

    if (user) {
      if (user.role !== data.role) {
        return res.status(403).json({
          error: `This email is already registered as a ${user.role}`,
        });
      }

      if (!user.isActive) {
        return res.status(403).json({
          error: 'Your account has been blocked by an admin',
        });
      }

      if (!user.googleId) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId,
            authProvider: user.passwordHash ? 'BOTH' : 'GOOGLE',
          },
          include: { patientProfile: true, doctorProfile: true },
        });
      }
    } else {
      user = await prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            email,
            googleId,
            authProvider: 'GOOGLE',
            role: data.role,
          },
        });

        if (data.role === 'PATIENT') {
          await tx.patientProfile.create({
            data: { userId: createdUser.id, fullName },
          });
        } else {
          await tx.doctorProfile.create({
            data: { userId: createdUser.id, fullName },
          });
        }

        return tx.user.findUnique({
          where: { id: createdUser.id },
          include: { patientProfile: true, doctorProfile: true },
        });
      });
    }

    const tokens = buildTokenPair(user);
    const refreshTokenHash = await hashPassword(tokens.refreshToken);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash },
    });

    const nextStep =
      user.role === 'DOCTOR' &&
      user.doctorProfile?.verificationStatus === 'DOCUMENTS_REQUIRED'
        ? 'UPLOAD_VERIFICATION_DOCS'
        : null;

    return res.json({
      user: sanitizeUser(user),
      ...tokens,
      ...(nextStep ? { nextStep } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const data = verifyOtpSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { patientProfile: true, doctorProfile: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'Account not found' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({
        error: 'No active verification code found. Please request a new code.',
      });
    }

    if (user.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        error: 'Verification code has expired. Please request a new code.',
        expired: true,
      });
    }

    const isMatch = await comparePassword(data.otp, user.otpHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    const tokens = buildTokenPair(user);
    const refreshTokenHash = await hashPassword(tokens.refreshToken);

    const verifiedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        otpHash: null,
        otpExpiresAt: null,
        refreshTokenHash,
      },
      include: { patientProfile: true, doctorProfile: true },
    });

    return res.json({
      message: 'Email verified successfully',
      user: sanitizeUser(verifiedUser),
      ...tokens,
    });
  } catch (err) {
    return next(err);
  }
}

async function resendOtp(req, res, next) {
  try {
    const data = resendOtpSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true, email: true, isEmailVerified: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'Account not found' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    const otp = generateOtp();
    const otpHash = await hashPassword(otp);
    const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { otpHash, otpExpiresAt },
    });

    await sendOtpEmail(user.email, otp);

    return res.json({
      message: 'A new verification code has been sent to your email',
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  signup,
  signin,
  refresh,
  logout,
  me,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
  resetPassword,
  googleAuth,
  verifyOtp,
  resendOtp,
};
