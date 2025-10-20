import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import formidable from 'formidable';
import { promises as fs } from 'fs';
import dbConnect from '@/lib/dbConnect';
import Certificate from '@/models/Certificate';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error('Please define the GEMINI_API_KEY environment variable inside .env.local');
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro-vision' });

async function fileToGenerativePart(path: string, mimeType: string) {
  return {
    inlineData: {
      data: (await fs.readFile(path)).toString('base64'),
      mimeType
    },
  };
}

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req: NextRequest) {
  await dbConnect();

  const form = formidable({});

  try {
    // @ts-expect-error - formidable expects IncomingMessage, not NextRequest
    const [_fields, files] = await form.parse(req);

    const certificateFile = files.certificate?.[0];

    if (!certificateFile) {
      return NextResponse.json({ message: 'No certificate file uploaded' }, { status: 400 });
    }

    const imagePart = await fileToGenerativePart(certificateFile.filepath, certificateFile.mimetype || 'image/png');

    const prompt = "Extract the student's name, date of birth, and course from this certificate. Return the data in JSON format with keys: studentName, dateOfBirth, course.";

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();
    
    const extractedData = JSON.parse(text.replace(/```json\n?|```/g, ''));

    const { studentName, dateOfBirth, course } = extractedData;

    if (!studentName || !dateOfBirth || !course) {
      return NextResponse.json({ message: 'Could not extract all required fields from the certificate' }, { status: 400 });
    }

    const certificate = await Certificate.findOne({
      studentName,
      dateOfBirth,
      course,
    });

    if (certificate) {
      return NextResponse.json({ verified: true, certificate }, { status: 200 });
    } else {
      return NextResponse.json({ verified: false }, { status: 404 });
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
