/**
 * Manual integration test for landlord registration endpoint
 * 
 * This script tests the landlord registration API endpoint with document upload
 * 
 * Usage: npx ts-node scripts/test-landlord-registration.ts
 */

import prisma from '../src/lib/prisma';
import { readFileSync } from 'fs';
import { join } from 'path';

async function testLandlordRegistration() {
  console.log('🧪 Testing Landlord Registration Endpoint\n');

  try {
    // Test data
    const testEmail = `landlord-test-${Date.now()}@example.com`;
    const testPhone = `98765${String(Math.floor(Math.random() * 100000)).padStart(5, '0')}`;

    console.log('📝 Test Data:');
    console.log(`   Email: ${testEmail}`);
    console.log(`   Phone: ${testPhone}\n`);

    // Prepare form data
    const formData = new FormData();
    formData.append('firstName', 'Test');
    formData.append('lastName', 'Landlord');
    formData.append('email', testEmail);
    formData.append('phone', testPhone);
    formData.append('password', 'TestPassword123!');

    // Create a mock document file
    const mockDocument = new Blob(['Mock property ownership document content'], {
      type: 'application/pdf'
    });
    const mockFile = new File([mockDocument], 'ownership-document.pdf', {
      type: 'application/pdf'
    });
    formData.append('documents', mockFile);

    console.log('📤 Sending registration request...\n');

    // Make the request
    const response = await fetch('http://localhost:3000/api/auth/register/landlord', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    console.log('📥 Response Status:', response.status);
    console.log('📥 Response Data:', JSON.stringify(data, null, 2), '\n');

    // Verify in database
    if (response.status === 201 && data.user) {
      console.log('✅ Registration successful!\n');
      console.log('🔍 Verifying database records...\n');

      const user = await prisma.user.findUnique({
        where: { id: data.user.id },
        include: {
          submittedVerifications: true,
        },
      });

      if (user) {
        console.log('✅ User created in database:');
        console.log(`   ID: ${user.id}`);
        console.log(`   Name: ${user.firstName} ${user.lastName}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Phone: ${user.phone}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Email Verified: ${user.emailVerified}`);
        console.log(`   Verification Token: ${user.emailVerificationToken ? 'Generated' : 'Missing'}\n`);

        // Check verification request
        const verificationRequests = user.submittedVerifications;
        if (verificationRequests.length > 0) {
          console.log('✅ Verification request created:');
          console.log(`   Request ID: ${verificationRequests[0].id}`);
          console.log(`   Type: ${verificationRequests[0].requestType}`);
          console.log(`   Status: ${verificationRequests[0].status}`);
          console.log(`   Documents: ${verificationRequests[0].documents.length} file(s)\n`);
        } else {
          console.log('⚠️  No verification request found\n');
        }

        // Check documents
        const documents = await prisma.document.findMany({
          where: { uploadedBy: user.id },
        });

        if (documents.length > 0) {
          console.log('✅ Documents uploaded:');
          documents.forEach((doc, index) => {
            console.log(`   ${index + 1}. ${doc.fileName} (${doc.documentType})`);
          });
          console.log();
        } else {
          console.log('⚠️  No documents found\n');
        }

        // Clean up test data
        console.log('🧹 Cleaning up test data...');
        await prisma.document.deleteMany({
          where: { uploadedBy: user.id },
        });
        await prisma.verificationRequest.deleteMany({
          where: { submittedBy: user.id },
        });
        await prisma.user.delete({
          where: { id: user.id },
        });
        console.log('✅ Test data cleaned up\n');

        console.log('🎉 Test completed successfully!\n');
      } else {
        console.log('❌ User not found in database\n');
      }
    } else {
      console.log('❌ Registration failed\n');
      console.log('Error details:', data);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Stack trace:', error.stack);
    }
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testLandlordRegistration();
