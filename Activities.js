const express = require("express");
const axios = require("axios");
require("dotenv").config();
const app = express();
const BASE_URI = process.env.BASE_URI;
const FormData = require("form-data");
const path = require("path");
const fs = require("fs");
const SOURCE_ACCESS_TOKEN = process.env.SOURCE_ACCESS_TOKEN;
const EMAILS_LOG_FILE = path.join(__dirname, "msdynamic-emails.json");
app.use(express.json());

async function processEmails(data, accessToken, existingId) {
  const entityId = data.contactid || data.leadid;
  const entityType = data.contactid ? 'contact' : data.leadid ? 'lead' : null;

  if (!entityId || !entityType) {
    console.log("No valid contactid or leadid found in data");
    return;
  }

  console.log(`📌 Processing ${entityType}Id: ${entityId}`);

  try {
    const emails = await fetchEmailsWithAttachmentsFromMsdynamicContacts(entityId, accessToken, existingId, entityType);
    // If needed, process emails here
  } catch (err) {
    console.error(`Error processing ${entityType}Id ${entityId}:`, err.message);
  }
}


async function fetchEmailsWithAttachmentsFromMsdynamicContacts(contactId, accessToken, existingId) {
  console.log("Fetching emails for contactId:", contactId);
  const allEmails = [];

  // Get all emails related to the contact
  const emailUrl = `${BASE_URI}/api/data/v9.2/emails?$filter=_regardingobjectid_value eq ${contactId}`;

  try {
    const response = await axios.get(emailUrl, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json"
      },
    });

    const emailList = response.data.value || [];
    console.log("Total emails found:", emailList.length);

    for (const emailData of emailList) {
      const activityId = emailData.activityid;

      const formattedEmail = {
        subject: emailData.subject,
        content: emailData.description || "",
        sentDateTime: emailData.senton,
        activityId: emailData.activityid,
        contactId: emailData._regardingobjectid_value || existingId,
        hasAttachment: false,
        attachmentInfo: []
      };

      const uploadedFileIds = [];

      // Fetch attachments if they exist
      const attachmentUrl = `${BASE_URI}/api/data/v9.2/activitymimeattachments?$filter=_objectid_value eq ${activityId}`;
      const attachmentResponse = await axios.get(attachmentUrl, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      });

      const attachments = attachmentResponse.data.value || [];
      console.log(`Found ${attachments.length} attachments for email ${activityId}`);

      if (attachments.length > 0) {
        formattedEmail.hasAttachment = true;

        for (const attachment of attachments) {
          console.log("Uploading attachment:", attachment.filename);

          const fileBuffer = Buffer.from(attachment.body, "base64");
          const uploadedFile = await uploadFileToHubSpot(fileBuffer, attachment.filename, SOURCE_ACCESS_TOKEN);

          if (uploadedFile?.id) {
            uploadedFileIds.push(uploadedFile.id);
            formattedEmail.attachmentInfo.push({
              id: uploadedFile.id,
              name: attachment.filename
            });
          }
        }
      }

      // Create engagement with or without attachments
      await createEngagementWithAttachment(
        formattedEmail,
        existingId,
        uploadedFileIds,
        SOURCE_ACCESS_TOKEN
      );

      allEmails.push(formattedEmail);
    }
  } catch (error) {
    console.error("❌ Error while fetching emails or attachments:", error.response?.data || error.message);
  }

  return allEmails;
}

async function uploadFileToHubSpot(fileBuffer, fileName, accessToken) {
  try {
    console.log('📁 Preparing to upload file to HubSpot...');
    if (!fileName) {
      const timestamp = Date.now();
      fileName = `upload_${timestamp}.txt`;
    } else if (!fileName.includes('.')) {
      // Ensure file has an extension
      fileName += '.txt';
    }

    console.log('📦 File Name:', fileName);
    // console.log('🔐 Using Access Token:', accessToken.slice(0, 10) + '...');

    const form = new FormData();
    form.append('file', fileBuffer, {
      filename: fileName,
      contentType: 'application/octet-stream',
    });

    // ✅ Add required folderPath (or use folderId instead)
    form.append('folderPath', 'uploads');
    form.append('options', JSON.stringify({ access: 'PRIVATE' }));

    console.log('📝 Form prepared, sending POST request to HubSpot...');

    const uploadUrl = 'https://api.hubapi.com/files/v3/files';
    const response = await axios.post(uploadUrl, form, {
      headers: {
        Authorization: `Bearer ${SOURCE_ACCESS_TOKEN}`,
        ...form.getHeaders(),
      },
    });

    console.log('✅ Uploaded file to HubSpot successfully!');
    console.log('📎 File Info:', response.data);

    return response.data;

  } catch (error) {
    console.error('❌ Error uploading file to HubSpot:');
    console.error(error.response?.data || error.message);
    throw error;
  }
}
async function createEngagementWithAttachment(
  formattedEmail,
  hubSpotContactId,
  uploadedFileIds,
  accessToken
) {
  try {
    const timestamp = formattedEmail.sentDateTime
      ? new Date(formattedEmail.sentDateTime).getTime()
      : Date.now();

    const emailBody = formattedEmail.content || "No body content";

    const engagementData = {
      engagement: {
        active: true,
        type: "EMAIL",
        timestamp: timestamp,
      },
      associations: {
        contactIds: [hubSpotContactId],
      },
      attachments: uploadedFileIds.map(id => ({ id })),

      metadata: {
        html: emailBody,
        subject: formattedEmail.subject || "No subject content",
        from: {
          email: formattedEmail.from || "",
        },
        to: formattedEmail.to?.map(email => ({ email })) || [],
      },
    };

    const engagementResponse = await axios.post(
      "https://api.hubapi.com/engagements/v1/engagements",
      engagementData,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(`✅ Email synced with HubSpot for contact ID ${hubSpotContactId}.`);
  } catch (error) {
    console.error(
      `❌ Error syncing email for contact ID ${hubSpotContactId}:`,
      error.response ? error.response.data : error.message
    );
  }
}


module.exports = {
  processEmails
};
