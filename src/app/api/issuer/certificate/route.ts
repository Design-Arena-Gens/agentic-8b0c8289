import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Template from '@/models/Template';
import Certificate from '@/models/Certificate';
import PptxGenJS from 'pptxgenjs';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  await dbConnect();

  const role = req.nextUrl.searchParams.get('role');
  const issuerId = req.nextUrl.searchParams.get('userId');

  if (role !== 'issuer') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { studentName, dateOfBirth, course } = await req.json();

    if (!studentName || !dateOfBirth || !course) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    const template = await Template.findOne({ name: 'default' });
    if (!template) {
      return NextResponse.json({ message: 'Certificate template not found' }, { status: 404 });
    }

    const pres = new PptxGenJS();
    await pres.load(template.data);

    pres.slides.forEach(slide => {
      slide.shapes.forEach(shape => {
        if (shape.type === 'textbox' && shape.text) {
          let text = shape.text.toString();
          text = text.replace('{NAME}', studentName);
          text = text.replace('{DATE_OF_BIRTH}', dateOfBirth);
          text = text.replace('{COURSE}', course);
          shape.text = text;
        }
      });
    });

    const certificateData = await pres.write('base64');
    
    const certificateHash = crypto.createHash('sha256').update(certificateData as string).digest('hex');

    const certificate = new Certificate({
      studentName,
      dateOfBirth,
      course,
      issuerId,
      certificateHash,
    });

    await certificate.save();

    const headers = new Headers();
    headers.append('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    headers.append('Content-Disposition', `attachment; filename="certificate.pptx"`);

    const buffer = Buffer.from(certificateData as string, 'base64');

    return new NextResponse(buffer, {
      status: 200,
      headers,
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
