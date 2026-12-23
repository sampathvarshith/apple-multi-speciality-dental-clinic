/**
 * Central configuration for Apple Multi Speciality Dental Clinic (Sample Design).
 * Update `whatsappNumber` to a test number if needed before sharing with the clinic.
 */
window.CLINIC_CONFIG = {
  name: "Apple Multi Speciality Dental Clinic",
  shortName: "Apple Dental",
  sampleLabel: "Sample design",
  address: "MIG 54, MVP Double Road, MVP Sector 7, MVP Colony, Visakhapatnam, Andhra Pradesh 530017",
  area: "MVP Colony, Visakhapatnam",
  phoneDisplay: "+91 89858 86906",
  phoneHref: "tel:+918985886906",
  // Single config value for clinic WhatsApp number (country code + 10-digit number, no +)
  whatsappNumber: "918985886906",
  timings: "[CONFIRM WITH CLINIC]",
  sampleSlotWindows: [
    { label: "Morning (to confirm)", startHour: 10, endHour: 13 },
    { label: "Evening (to confirm)", startHour: 16, endHour: 20 }
  ],
  slotIntervalMinutes: 30,
  googleReviewsUrl: "https://www.google.com/maps/search/?api=1&query=Apple+Multi+Speciality+Dental+Clinic+MVP+Colony+Visakhapatnam",
  mapEmbedUrl: "https://maps.google.com/maps?q=17.7417133,83.3322064&z=17&output=embed",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=17.7417133,83.3322064",
  doctors: [
    {
      id: "any",
      name: "Any Available Doctor",
      role: "Clinic assignment",
      qualifications: "[TO CONFIRM]",
      experience: "[TO CONFIRM]"
    },
    {
      id: "chandra-rekha",
      name: "Dr. Chandra Rekha",
      role: "[TO CONFIRM]",
      qualifications: "[TO CONFIRM]",
      experience: "[TO CONFIRM]"
    },
    {
      id: "naveen-vittal",
      name: "Dr. Naveen Vittal",
      role: "Periodontist (to confirm)",
      qualifications: "[TO CONFIRM]",
      experience: "[TO CONFIRM]"
    }
  ],
  treatments: [
    "Check-up and X-ray",
    "Scaling and Polishing",
    "Tooth-coloured Fillings",
    "Root Canal",
    "Crowns and Bridges",
    "Implants",
    "Braces and Aligners",
    "Gum Treatment",
    "Teeth Whitening",
    "Children's Dentistry",
    "Extraction"
  ]
};
