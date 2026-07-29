import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { saveUpload } from '@/lib/upload'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const s = await prisma.siteSettings.upsert({
    where: { id: 'settings' },
    create: { id: 'settings' },
    update: {},
  })
  return NextResponse.json(s)
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const ct = req.headers.get('content-type') || ''
  if (ct.includes('multipart/form-data')) {
    const form = await req.formData()
    const file = form.get('qr') as File | null
    let adminPaymentQr: string | undefined
    if (file && typeof file !== 'string' && file.size > 0) {
      adminPaymentQr = await saveUpload(file, 'admin')
    }
    const adminPaymentMethod = (form.get('adminPaymentMethod') as string) || null
    const adminPaymentName = (form.get('adminPaymentName') as string) || null
    const adminPaymentNumber = (form.get('adminPaymentNumber') as string) || null
    const fp = form.get('featurePricePaid')
    const parsedFp = fp != null && String(fp) !== '' ? parseInt(String(fp), 10) : NaN
    const featurePricePaid = Number.isFinite(parsedFp) ? parsedFp : undefined

    const s = await prisma.siteSettings.upsert({
      where: { id: 'settings' },
      create: {
        id: 'settings',
        adminPaymentQr: adminPaymentQr ?? null,
        adminPaymentMethod,
        adminPaymentName,
        adminPaymentNumber,
        featurePricePaid: featurePricePaid ?? 5000,
      },
      update: {
        ...(adminPaymentQr && { adminPaymentQr }),
        adminPaymentMethod,
        adminPaymentName,
        adminPaymentNumber,
        ...(featurePricePaid !== undefined && { featurePricePaid }),
      },
    })
    return NextResponse.json(s)
  }

  const body = await req.json()
  const s = await prisma.siteSettings.upsert({
    where: { id: 'settings' },
    create: {
      id: 'settings',
      adminPaymentQr:     body.adminPaymentQr ?? undefined,
      adminPaymentMethod: body.adminPaymentMethod,
      adminPaymentName:   body.adminPaymentName,
      adminPaymentNumber: body.adminPaymentNumber,
      featurePricePaid:   typeof body.featurePricePaid === 'number' ? body.featurePricePaid : 5000,
    },
    update: {
      ...(body.adminPaymentQr !== undefined && { adminPaymentQr: body.adminPaymentQr }),
      ...(body.adminPaymentMethod !== undefined && { adminPaymentMethod: body.adminPaymentMethod }),
      ...(body.adminPaymentName !== undefined && { adminPaymentName: body.adminPaymentName }),
      ...(body.adminPaymentNumber !== undefined && { adminPaymentNumber: body.adminPaymentNumber }),
      ...(typeof body.featurePricePaid === 'number' && { featurePricePaid: body.featurePricePaid }),
    },
  })
  return NextResponse.json(s)
}
