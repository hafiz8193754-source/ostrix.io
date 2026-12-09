# Stock photos

Photographs on the public site are real stock images, free for commercial use. They are not Doctiva doctors, Doctiva patients, or a Doctiva office, and they are not used on doctor profile cards or the doctor directory. Credits stay in this file.

Pexels license: https://www.pexels.com/license/

| File | Where used | Photographer | Source |
| --- | --- | --- | --- |
| `public/images/stock/hero-consult.webp` | Homepage hero | Karolina Grabowska (Kaboompics) | https://www.pexels.com/photo/patient-having-an-online-appointment-with-a-doctor-using-laptop-7195084/ |
| `public/images/stock/doctor-video.webp` | Homepage, How it works, step 2 | Vitaly Gariev | https://www.pexels.com/photo/doctor-consulting-patient-via-online-video-call-39192424/ |
| `public/images/stock/laptop-home.webp` | Homepage, How it works, step 1 | cottonbro studio | https://www.pexels.com/photo/person-using-macbook-pro-beside-white-ceramic-mug-5052875/ |
| `public/images/stock/family-care.webp` | Homepage care section, and About | Andrea Piacquadio | https://www.pexels.com/photo/joyful-adult-daughter-greeting-happy-surprised-senior-mother-in-garden-3768131/ |
| `public/images/stock/medicine.webp` | Homepage, How it works, step 3 | Anna Shvets | https://www.pexels.com/photo/photo-medication-pills-on-white-plastic-container-3683074/ |
| `public/images/stock/stethoscope.webp` | Homepage, What you get | Karolina Grabowska (Kaboompics) | https://www.pexels.com/photo/crop-unrecognizable-male-doctor-with-stethoscope-4021775/ |
| `public/images/stock/login-desk.webp` | Sign in and create account | Julia M Cameron | https://www.pexels.com/photo/person-writing-on-notebook-4144923/ |

Files are cropped WebP. `next/image` serves AVIF and WebP. The homepage and About photos load immediately so they are painted with the page. The only on-page credit is one footer line: photos are illustrative and do not show Doctiva doctors or patients. Photographer credits stay in this file.

## Homepage hero background (December 2026)

| File | Where used | Source |
| --- | --- | --- |
| `public/images/stock/hero-banner.webp` | Homepage hero, full-bleed blurred background | AI-generated image (created with the built-in image generation tool on 2026-12-09), not a stock photo and not a real person |

The image shows a South Asian woman at home on a video call with a doctor on her phone. It was generated because no suitable free Pexels/Unsplash photo with a South Asian telehealth scene could be found. The 1280x720 original was upscaled to 2560x1440 and blurred before it was saved as WebP (about 24 KB), so the browser does no blur work and the LCP stays fast. The photo is decorative (`alt=""`, `aria-hidden`). It is illustrative only and does not show a Doctiva doctor or patient.
