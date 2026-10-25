// src/core/infrastructure/mailer/mailer.service.ts
import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';

export interface SendMailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

@Injectable()
export class MailerService implements OnModuleInit {
    private readonly logger = new Logger(MailerService.name);
    private transporter!: Transporter;
    private from!: string;

    constructor(@Inject(ConfigService) private readonly config: ConfigService) { }

    onModuleInit(): void {
        const host = this.config.getOrThrow<string>('SMTP_HOST');
        const port = this.config.getOrThrow<number>('SMTP_PORT');
        const user = this.config.get<string>('SMTP_USER');
        const pass = this.config.get<string>('SMTP_PASS');
        const secure = this.config.get<boolean>('SMTP_SECURE') ?? false;
        this.from = this.config.getOrThrow<string>('SMTP_FROM');

        this.transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: user && pass ? { user, pass } : undefined,
        });

        this.logger.log(`Mailer configured (${host}:${port}, secure=${secure})`);
    }

    async send(options: SendMailOptions): Promise<void> {
        await this.transporter.sendMail({
            from: this.from,
            to: options.to,
            subject: options.subject,
            html: options.html,
            text: options.text,
        });
    }
}