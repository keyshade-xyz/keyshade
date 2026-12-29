import { createTransport } from 'nodemailer'
import { MailService } from './mail.service'

jest.mock('nodemailer', () => ({
  createTransport: jest.fn()
}))

// process.env is typed with the parsed schema output, but holds raw strings
const rawEnv = process.env as Record<string, string | undefined>

describe('MailService', () => {
  const originalSmtpSecure = rawEnv.SMTP_SECURE

  afterEach(() => {
    jest.clearAllMocks()

    if (originalSmtpSecure === undefined) {
      delete rawEnv.SMTP_SECURE
    } else {
      rawEnv.SMTP_SECURE = originalSmtpSecure
    }
  })

  const getSecureOption = (): unknown => {
    new MailService()
    return (createTransport as jest.Mock).mock.calls[0][0].secure
  }

  it.each([
    ['true', true],
    ['false', false],
    ['', false]
  ])('should parse SMTP_SECURE=%p as %p', (value, expected) => {
    rawEnv.SMTP_SECURE = value

    expect(getSecureOption()).toBe(expected)
  })

  it('should default secure to false when SMTP_SECURE is not set', () => {
    delete rawEnv.SMTP_SECURE

    expect(getSecureOption()).toBe(false)
  })
})
