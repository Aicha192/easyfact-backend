
import { Test, TestingModule } from '@nestjs/testing';
import {
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { MailService } from './mail.service';

jest.mock('resend', () => ({
  Resend: jest.fn(),
}));

describe('MailService', () => {
  let service: MailService;

  const mockSend = jest.fn();

  const mockConfigService = {
    get: jest.fn().mockReturnValue('test_api_key'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    mockConfigService.get.mockReturnValue('test_api_key');

    (Resend as jest.Mock).mockImplementation(() => ({
      emails: {
        send: mockSend,
      },
    }));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('doit être défini', () => {
    expect(service).toBeDefined();
  });

  it('doit refuser de démarrer sans clé API Resend', async () => {
    mockConfigService.get.mockReturnValue(undefined);

    await expect(
      Test.createTestingModule({
        providers: [
          MailService,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile(),
    ).rejects.toThrow('RESEND_API_KEY est manquant');
  });

  it('doit envoyer un e-mail de réinitialisation', async () => {
    mockSend.mockResolvedValue({
      data: { id: 'email-test-123' },
      error: null,
    });

    await expect(
      service.sendPasswordResetEmail(
        'test@example.com',
        'https://example.com/reset?token=test',
      ),
    ).resolves.toBeUndefined();

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'test@example.com',
        subject: 'Réinitialisation de votre mot de passe EasyFact',
      }),
    );
  });

  it('doit lever une erreur si Resend refuse l’envoi', async () => {
    mockSend.mockResolvedValue({
      data: null,
      error: {
        message: 'API Resend indisponible',
      },
    });

    await expect(
      service.sendPasswordResetEmail(
        'test@example.com',
        'https://example.com/reset?token=test',
      ),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
