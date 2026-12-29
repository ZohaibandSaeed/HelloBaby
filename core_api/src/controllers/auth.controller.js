const prisma = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');
const {
  signupSchema,
  signinSchema,
  refreshSchema,
  forgotPasswordSchema,
} = require('../validators/auth.validator');

function buildTokenPair(user) {
  const payload = { sub: user.id, role: user.role };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

function sanitizeUser(user) {
  const { passwordHash: _p, refreshTokenHash: _r, ...safeUser } = user;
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

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: data.email,
          passwordHash,
          role: data.role,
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

    const tokens = buildTokenPair(user);
    const refreshTokenHash = await hashPassword(tokens.refreshToken);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash },
    });

    return res.status(201).json({
      user: sanitizeUser(user),
      ...tokens,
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

    if (!user || !(await comparePassword(data.password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const tokens = buildTokenPair(user);
    const refreshTokenHash = await hashPassword(tokens.refreshToken);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash },
    });

    return res.json({
      user: sanitizeUser(user),
      ...tokens,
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

async function forgotPassword(req, res, next) {
  try {
    const data = forgotPasswordSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({ error: 'No account found with this email' });
    }

    const passwordHash = await hashPassword(data.newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        refreshTokenHash: null,
      },
    });

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { signup, signin, refresh, logout, me, forgotPassword };
