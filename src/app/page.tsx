'use client';

import { useState } from 'react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [verificationResult, setVerificationResult] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to verify.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setVerificationResult(null);

    const formData = new FormData();
    formData.append('certificate', file);

    try {
      const res = await fetch('/api/verify/certificate', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      setVerificationResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-center text-gray-800">
          Certificate Verification
        </h1>
        <p className="text-center text-gray-600">
          Upload a certificate to verify its authenticity.
        </p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="certificate" className="block text-sm font-medium text-gray-700">
              Certificate File
            </label>
            <input
              id="certificate"
              name="certificate"
              type="file"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:bg-gray-400"
          >
            {isLoading ? 'Verifying...' : 'Verify Certificate'}
          </button>
        </form>
        {error && <p className="mt-4 text-center text-red-500">{error}</p>}
        {verificationResult && (
          <div className="mt-6 p-4 bg-gray-50 rounded-md">
            <h2 className="text-xl font-semibold text-center">Verification Result</h2>
            {verificationResult.verified ? (
              <div className="text-center text-green-600">
                <p className="font-bold">Certificate is Authentic</p>
                <pre className="mt-2 text-sm text-left text-gray-700 bg-gray-100 p-2 rounded">
                  {JSON.stringify(verificationResult.certificate, null, 2)}
                </pre>
              </div>
            ) : (
              <p className="font-bold text-center text-red-600">
                Certificate is Not Authentic
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}