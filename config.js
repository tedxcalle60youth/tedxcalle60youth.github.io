/*
  TEDxCalle 60 Youth — site settings.
  Every link and date on the page comes from this file. Change it here only.
  See README.md for step-by-step instructions.
*/
window.SITE_CONFIG = {
  // WhatsApp community for families (main button until the call opens)
  COMMUNITY_URL: "https://chat.whatsapp.com/JwIaqHTRn4L6LMNlxfdjiU",

  // Instagram profile
  INSTAGRAM_URL: "https://www.instagram.com/tedxcalle60youth/",

  // Contact email (shown on the page and used for every "write to us" link)
  EMAIL: "tedxmeridayouth@gmail.com",

  // Volunteer WhatsApp links (Spanish page / English page)
  VOLUNTEER_WA_ES: "https://wa.me/529991096189?text=Hola%2C%20me%20gustar%C3%ADa%20ser%20voluntaria%2Fo%20en%20TEDxCalle%2060%20Youth.",
  VOLUNTEER_WA_EN: "https://wa.me/529991096189?text=Hi%2C%20I%27d%20like%20to%20volunteer%20for%20TEDxCalle%2060%20Youth.",

  // Application form (Google Form, opens Jan 4). Every "Postúlate aquí / Apply here" button uses these.
  // The button picks the link for the language the page shows at the moment of the click:
  // Spanish page -> APPLY_URL_ES, English page -> APPLY_URL_EN. APPLY_URL is the plain link, used if one of those is empty.
  // While APPLY_URL is empty the buttons keep pointing to the community, even after the date below.
  APPLY_URL: "https://docs.google.com/forms/d/e/1FAIpQLSdczUh5NhdhQ6WJiKmmjCzzUZQFAYCffNypfPUWOo0Og0Om-g/viewform",
  APPLY_URL_ES: "https://docs.google.com/forms/d/e/1FAIpQLSdczUh5NhdhQ6WJiKmmjCzzUZQFAYCffNypfPUWOo0Og0Om-g/viewform?usp=pp_url&entry.517647240=Espa%C3%B1ol",
  APPLY_URL_EN: "https://docs.google.com/forms/d/e/1FAIpQLSdczUh5NhdhQ6WJiKmmjCzzUZQFAYCffNypfPUWOo0Og0Om-g/viewform?usp=pp_url&entry.517647240=English",

  // The moment the call for speakers opens (Mérida time, UTC-6).
  // From this moment, and only if APPLY_URL is filled in, every Apply button becomes "Postúlate aquí / Apply here".
  CALL_OPENS: "2027-01-04T00:00:00-06:00",

  // The moment the call for speakers closes (Mérida time): the end of Sunday Feb 7, 2027.
  // From this moment every Apply button says "Únete a la comunidad de WhatsApp / Join the WhatsApp community"
  // and opens COMMUNITY_URL; the phone bar at the bottom goes away; the hero line says the call has closed.
  CALL_CLOSES: "2027-02-08T00:00:00-06:00",

  // Lina's welcome video on the laptop screen. false = the laptop plays only the brand intro and shows no play button.
  // Set to true once the Video Pipeline's finished web copy is in media/lina-bienvenida.mp4.
  WELCOME_VIDEO: true,

  // Sponsors. Add one ONLY after it has DELIVERED its commitment (Peter's rule), and only when the TEDx thread writes it.
  // Each entry: { name: "Company name", logo: "assets/sponsors/file.png", url: "https://..." }
  // TED's rule: sponsors are thanked on a separate page (patrocinadores.html), never on the home page.
  // The menu link to that page appears by itself when this list has at least one entry.
  SPONSORS: []
};
