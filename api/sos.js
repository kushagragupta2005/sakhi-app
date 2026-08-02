import twilio from "twilio";
import { getAlertContacts, maskPhone, saveSosEvent } from "./store.js";

function toLocationLink(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return "Location unavailable";
  }

  return `https://maps.google.com/?q=${lat},${lng}`;
}

function publicDeliveryResult(result) {
  if (result.status === "sent") {
    return result;
  }

  return {
    contactId: result.contactId,
    name: result.name,
    relation: result.relation,
    phoneMasked: result.phoneMasked,
    status: "failed"
  };
}

export default async function handler(req, res) {
  try {
    const { TWILIO_SID, TWILIO_TOKEN, TWILIO_NUMBER } = process.env;

    // Check if credentials are configured
    if (!TWILIO_SID || !TWILIO_TOKEN || !TWILIO_NUMBER) {
      console.error("Missing Twilio credentials in .env");
      return res.status(400).json({
        success: false,
        message: "Twilio credentials not configured. Please add TWILIO_SID, TWILIO_TOKEN, and TWILIO_NUMBER to .env"
      });
    }

    const contacts = await getAlertContacts();

    if (contacts.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No active emergency contacts with phone numbers are configured"
      });
    }

    const client = twilio(TWILIO_SID, TWILIO_TOKEN);

    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    const riskLevel = Number(req.body?.riskLevel || 0);
    const locationUrl = toLocationLink(lat, lng);
    const riskText = Number.isFinite(riskLevel)
      ? `Risk score: ${Math.round(riskLevel * 100)}%`
      : "Risk score unavailable";

    console.log(`Sending SOS SMS to ${contacts.length} contact(s) from ${TWILIO_NUMBER}`);

    const deliveries = await Promise.allSettled(
      contacts.map(async (contact) => {
        const message = await client.messages.create({
          body: `SOS Alert from Sakhi Guardian.\nI may need help.\n${riskText}\nLive Location:\n${locationUrl}`,
          from: TWILIO_NUMBER,
          to: contact.phone
        });

        return {
          contactId: contact.id,
          name: contact.name,
          relation: contact.relation,
          phoneMasked: maskPhone(contact.phone),
          status: "sent",
          sid: message.sid
        };
      })
    );

    const results = deliveries.map((delivery, index) => {
      if (delivery.status === "fulfilled") {
        return delivery.value;
      }

      console.error("Twilio delivery failed:", delivery.reason);

      return {
        contactId: contacts[index].id,
        name: contacts[index].name,
        relation: contacts[index].relation,
        phoneMasked: maskPhone(contacts[index].phone),
        status: "failed"
      };
    });
    const publicResults = results.map(publicDeliveryResult);

    const sentCount = results.filter((result) => result.status === "sent").length;
    const event = await saveSosEvent({
      status: sentCount > 0 ? "sent" : "failed",
      message: `SOS delivered to ${sentCount}/${contacts.length} contact(s)`,
      location: Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null,
      riskLevel,
      contacts: results
    });

    if (sentCount === 0) {
      return res.status(502).json({
        success: false,
        message: "SOS could not be delivered to any emergency contact",
        results: publicResults,
        event
      });
    }

    res.status(200).json({
      success: true,
      message: `SOS sent to ${sentCount}/${contacts.length} emergency contact(s)`,
      results: publicResults,
      event
    });

  } catch (error) {
    console.error("Error sending SMS:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send SOS"
    });
  }
}
