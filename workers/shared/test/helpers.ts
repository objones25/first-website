export const SITE_ORIGIN = 'https://owenbeckettjones.com'

export class FakeRateLimiter {
  readonly keys: string[] = []
  constructor(private readonly allow = true) {}
  async limit({ key }: { key: string }): Promise<{ success: boolean }> {
    this.keys.push(key)
    return { success: this.allow }
  }
}
