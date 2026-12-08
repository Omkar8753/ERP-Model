import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport } from "nodemailer";

interface SmtpConfiguration {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

@Injectable()
export class MailService {
  constructor(private readonly config: ConfigService) {}

  assertConfigured(): void {
    this.configuration();
  }

  async sendPasswordReset(email: string, resetUrl: string): Promise<void> {
    const smtp = this.configuration();
    const transporter = createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: { user: smtp.user, pass: smtp.password }
    });
    const text = `A password reset was requested for your ERP account. Use this link within 30 minutes: ${resetUrl}\n\nIf you did not request this, you can ignore this message.`;
    await transporter.sendMail({
      from: smtp.from,
      to: email,
      subject: "Reset your ERP System password",
      text,
      html: `<p>A password reset was requested for your ERP account.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this message.</p>`
    });
  }

  private configuration(): SmtpConfiguration {
    const host = this.config.get<string>("SMTP_HOST");
    const portValue = this.config.get<string>("SMTP_PORT");
    const user = this.config.get<string>("SMTP_USER");
    const password = this.config.get<string>("SMTP_PASSWORD");
    const from = this.config.get<string>("SMTP_FROM");
    const port = Number(portValue);
    if (!host || !portValue || !user || !password || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
      throw new ServiceUnavailableException("Password recovery email is not configured");
    }
    return { host, port, user, password, from };
  }
}
