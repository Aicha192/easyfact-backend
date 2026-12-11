jest.mock('../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

jest.mock('../mail/mail.service', () => ({
  MailService: class MailService {},
}));

import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
};

const mockMailService = {
  sendPasswordResetEmail: jest.fn(),
};

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        JwtService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('ne doit rien faire si l’adresse e-mail est inconnue', async () => {
  mockPrisma.user.findUnique.mockResolvedValue(null);

  await service.forgotPassword('inconnu@example.com');

  expect(mockPrisma.user.update).not.toHaveBeenCalled();
  expect(
    mockMailService.sendPasswordResetEmail,
  ).not.toHaveBeenCalled();
});

it('doit invalider le token si Resend échoue', async () => {
  mockPrisma.user.findUnique.mockResolvedValue({
    id: 1,
    email: 'test@example.com',
  });

  mockPrisma.user.update.mockResolvedValue({});

  mockMailService.sendPasswordResetEmail.mockRejectedValue(
    new Error('Erreur Resend'),
  );

  mockPrisma.user.updateMany.mockResolvedValue({ count: 1 });

  await expect(
    service.forgotPassword('test@example.com'),
  ).resolves.toBeUndefined();

  expect(mockPrisma.user.updateMany).toHaveBeenCalledWith({
    where: {
      id: 1,
      resetPasswordToken: expect.any(String),
    },
    data: {
      resetPasswordToken: null,
      resetPasswordExpires: null,
    },
  });
});

  it('doit réinitialiser le mot de passe avec un token valide', async () => {
    mockPrisma.user.updateMany.mockResolvedValue({ count: 1 });

    const token = 'token-de-test';
    const hashedToken = createHash('sha256')
      .update(token)
      .digest('hex');

    const result = await service.resetPassword(
      token,
      'NouveauMotDePasse123',
    );

    expect(result).toBe(true);
    expect(mockPrisma.user.updateMany).toHaveBeenCalledWith({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          gt: expect.any(Date),
        },
      },
      data: {
        password: expect.any(String),
        passwordChangedAt: expect.any(Date),
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });
  });

  it('doit refuser un token invalide ou expiré', async () => {
    mockPrisma.user.updateMany.mockResolvedValue({ count: 0 });

    const result = await service.resetPassword(
      'token-invalide',
      'NouveauMotDePasse123',
    );

    expect(result).toBe(false);
  });
});
