import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import formidable from 'formidable';
import Template from '@/models/Template';
import dbConnect from '@/lib/dbConnect';

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: NextRequest) {
  await dbConnect();

  const role = req.nextUrl.searchParams.get('role');

  if (role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
  }

  const form = formidable({});

  try {
    // @ts-expect-error - formidable expects IncomingMessage, not NextRequest
    const [_fields, files] = await form.parse(req);

    const templateFile = files.template?.[0];

    if (!templateFile) {
      return NextResponse.json({ message: 'No template file uploaded' }, { status: 400 });
    }

    const templateData = await fs.readFile(templateFile.filepath);

    const template = new Template({
      name: 'default',
      data: templateData,
    });

    await Template.findOneAndUpdate({ name: 'default' }, template, { upsert: true });

    return NextResponse.json({ message: 'Template uploaded successfully' }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
