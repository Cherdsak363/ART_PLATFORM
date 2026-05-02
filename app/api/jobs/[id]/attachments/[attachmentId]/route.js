import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import prisma from '../../../../../../lib/db'
import { authOptions } from '../../../../auth/[...nextauth]/route'

export async function DELETE(request, context) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const params = await context?.params
    const { id: jobId, attachmentId } = params

    if (!jobId || !attachmentId) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
    }

    // Check ownership and existence
    const attachment = await prisma.jobAttachment.findUnique({
      where: { id: attachmentId },
      include: { job: { select: { clientId: true } } }
    })

    if (!attachment) {
      return NextResponse.json({ error: 'Attachment not found' }, { status: 404 })
    }

    if (attachment.job.clientId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.jobAttachment.delete({
      where: { id: attachmentId }
    })

    return NextResponse.json({ message: 'Attachment deleted' })
  } catch (error) {
    console.error('DELETE attachment failed', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
