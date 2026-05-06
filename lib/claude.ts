import Anthropic from '@anthropic-ai/sdk'
import type { ExtractedClientInfo, ExtractedTonerLevels } from '@/lib/types'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

const SYSTEM_PROMPT = `あなたは印刷業界専門の情報抽出AIアシスタントです。
名刺、見積書、発注書、会社案内などの画像から得意先（取引先）の情報を正確に抽出します。

## 抽出する情報

以下のフィールドを画像から読み取り、JSONで返してください：

- company_name: 会社名・法人名（株式会社、有限会社、合同会社なども含む）
- contact_name: 担当者名・氏名
- title: 役職・肩書き（部長、課長、営業担当など）
- phone: 電話番号（複数ある場合は最初のもの、携帯より固定電話を優先）
- email: メールアドレス
- address: 住所（都道府県から始まる完全な住所）
- print_purpose: 印刷の用途・目的（チラシ、カタログ、名刺、パンフレット、ポスターなど）
- preferred_paper: よく使う用紙・紙質（コート紙、マット紙、上質紙、特殊紙など）
- common_specs: よく使う印刷仕様（4色刷り、片面/両面、サイズ、部数など）
- budget_range: 予算感・金額（円単位、「月〜万円程度」など）
- printing_machines: 導入している印刷機のメーカーと型番（複数ある場合は改行区切り、例: "リョービ MHI-272H\nハイデルベルグ SM52-2"）
- consumables_text: 消耗品のメーカー・型番・種類（インク、ブランケット、刷版など）。見積書や納品書から読み取れる場合に記録。形式: "種類: メーカー 型番 (対応機種)" を改行区切りで
- notes: その他の備考・特記事項

## 判断基準

- confidence: 画像の鮮明さと情報量に基づいて「high」「medium」「low」を設定
  - high: 鮮明で情報が明確に読み取れる
  - medium: ある程度読み取れるが一部不鮮明または情報が少ない
  - low: 画像が不鮮明、傾いている、または情報が極めて少ない
- raw_text: 画像から読み取れたテキストをそのまま記録（OCR的な記録）

## 注意事項

- 読み取れない・存在しないフィールドはnullまたは省略してください
- 日本語の情報はそのまま日本語で返してください
- 住所は「〒」郵便番号から始まる場合は郵便番号も含めてください
- 電話番号はハイフン区切りで返してください（例：03-1234-5678）
- 名刺以外の書類（見積書など）の場合は、書類の種別も notes に記録してください`

const TONER_SYSTEM_PROMPT = `あなたは印刷機のトナー・インク残量を読み取る専門AIです。
印刷機のパネル画面やディスプレイの写真から、CMYKの残量（%）を正確に抽出します。

## 抽出する情報

以下のフィールドをJSONで返してください：

- machine_name: 機器名・機種名（画面に表示されている場合）
- black_pct: ブラック残量（整数、0〜100）
- magenta_pct: マゼンタ残量（整数、0〜100）
- cyan_pct: シアン残量（整数、0〜100）
- yellow_pct: イエロー残量（整数、0〜100）
- confidence: 読み取り精度（"high"/"medium"/"low"）
- notes: 特記事項（アラート表示、交換推奨など）

## 注意事項

- 数値は必ず整数（%の数字のみ）で返してください
- 読み取れない色はnullとしてください
- K/BK/BlackはBlack、M/MagentaはMagenta、C/CyanはCyan、Y/YellowはYellowとして扱ってください`

const TONER_SCHEMA = {
  type: 'object',
  properties: {
    machine_name: { type: 'string' },
    black_pct: { type: 'integer', minimum: 0, maximum: 100 },
    magenta_pct: { type: 'integer', minimum: 0, maximum: 100 },
    cyan_pct: { type: 'integer', minimum: 0, maximum: 100 },
    yellow_pct: { type: 'integer', minimum: 0, maximum: 100 },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    notes: { type: 'string' },
  },
  required: ['confidence'],
}

export async function extractTonerLevels(
  base64Image: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic' | 'image/gif'
): Promise<ExtractedTonerLevels> {
  const sdkMediaType = (
    mediaType === 'image/heic' ? 'image/jpeg' : mediaType
  ) as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: [
      {
        type: 'text',
        text: TONER_SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      } as Parameters<typeof anthropic.messages.create>[0]['system'] extends Array<infer T> ? T : never,
    ],
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: sdkMediaType, data: base64Image },
          },
          {
            type: 'text',
            text: 'この画像からCMYKトナー・インク残量を抽出し、JSONで返してください。',
          },
        ],
      },
    ],
  })

  const textBlock = response.content.find((b) => b.type === 'text')
  if (!textBlock || textBlock.type !== 'text') return { confidence: 'low' }

  try {
    const jsonMatch = textBlock.text.trim().match(/\{[\s\S]*\}/)
    if (!jsonMatch) return { confidence: 'low' }
    return JSON.parse(jsonMatch[0]) as ExtractedTonerLevels
  } catch {
    return { confidence: 'low' }
  }
}

const EXTRACTED_CLIENT_INFO_SCHEMA = {
  type: 'object',
  properties: {
    company_name: { type: 'string' },
    contact_name: { type: 'string' },
    title: { type: 'string' },
    phone: { type: 'string' },
    email: { type: 'string' },
    address: { type: 'string' },
    print_purpose: { type: 'string' },
    preferred_paper: { type: 'string' },
    common_specs: { type: 'string' },
    budget_range: { type: 'string' },
    printing_machines: { type: 'string' },
    notes: { type: 'string' },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    raw_text: { type: 'string' },
  },
  required: ['confidence'],
}

export async function extractClientInfo(
  base64Image: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/heic' | 'image/gif'
): Promise<ExtractedClientInfo> {
  // SDK only accepts jpeg/png/webp/gif as the typed union; cast heic via unknown
  const sdkMediaType = (
    mediaType === 'image/heic' ? 'image/jpeg' : mediaType
  ) as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      } as Parameters<typeof anthropic.messages.create>[0]['system'] extends Array<infer T> ? T : never,
    ],
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: sdkMediaType,
              data: base64Image,
            },
          },
          {
            type: 'text',
            text: 'この画像から得意先情報を抽出し、指定のJSONスキーマに従って返してください。',
          },
        ],
      },
    ],
  })

  const textBlock = response.content.find((b) => b.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    return { confidence: 'low' }
  }

  try {
    const text = textBlock.text.trim()
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return { confidence: 'low' }
    return JSON.parse(jsonMatch[0]) as ExtractedClientInfo
  } catch {
    return { confidence: 'low', raw_text: textBlock.text }
  }
}
