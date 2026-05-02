import prisma from '../../../../lib/db'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'

export async function GET(request, context) {
  try {
    const params = await context?.params
    const id = params?.id
    if (!id) {
      return NextResponse.json({ error: 'Missing job id' }, { status: 400 })
    }

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        client: { select: { id: true, name: true, email: true, avatarPath: true } },
        attachments: true,
      },
    })

    if (!job) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json(job)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch job' }, { status: 500 })
  }
}

export async function DELETE(request, context) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const params = await context?.params
    const id = params?.id
    if (!id) {
      return NextResponse.json({ error: 'Missing job id' }, { status: 400 })
    }

    const job = await prisma.job.findUnique({
      where: { id },
      select: { clientId: true }
    })

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    if (job.clientId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.job.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Job deleted' })
  } catch (error) {
    console.error('DELETE /api/jobs/[id] failed', error)
    return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 })
  }
}

export async function PATCH(request, context) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const params = await context?.params
    const id = params?.id
    if (!id) {
      return NextResponse.json({ error: 'Missing job id' }, { status: 400 })
    }

    const job = await prisma.job.findUnique({
      where: { id },
      select: { clientId: true }
    })

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    if (job.clientId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { title, description, category, style, budgetMin, budgetMax } = body

    const updatedJob = await prisma.job.update({
      where: { id },
      data: {
        title,
        description,
        category,
        style,
        budgetMin: budgetMin ? parseInt(budgetMin) : null,
        budgetMax: budgetMax ? parseInt(budgetMax) : null,
      }
    })

    return NextResponse.json(updatedJob)
  } catch (error) {
    console.error('PATCH /api/jobs/[id] failed', error)
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 })
  }
}
