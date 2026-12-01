import type { GoogleReview } from '../utils/reviewFilter';

export const GOOGLE_MAPS_REVIEWS_URL = 'https://maps.app.goo.gl/mnNTbzo2WU719QyQ7';

/**
 * Real 5-star written reviews from Yadhu Associates' Google Business page.
 * Every entry is automatically checked by filterApprovedReviews():
 *   - Must have rating === 5
 *   - Must have non-empty text
 *   - Must not contain any term in BLOCKLIST_TERMS (src/utils/reviewFilter.ts)
 */
export const VERIFIED_GOOGLE_REVIEWS: GoogleReview[] = [
  {
    authorName: 'Arun Kumar Potluri',
    rating: 5,
    text: 'Had an excellent experience with Yadhu Associates. They did the upholstery work for our sofa as well as our bed, and the results exceeded our expectations. The workmanship is outstanding, with great attention to detail, neat stitching, a beautiful finish, and an overall premium look.',
    relativeTimeDescription: 'a week ago',
  },
  {
    authorName: 'Aniket Verma',
    rating: 5,
    text: 'Good work. Excellent finishing, strong frame sofa made for me.',
    relativeTimeDescription: 'a month ago',
  },
  {
    authorName: 'Rajesh Kunchala',
    rating: 5,
    text: 'Excellent service! My old sofa was completely restored and now it looks brand new. The fabric quality is very good and the cushions are comfortable. The work was done on time and the finishing is perfect. Highly recommended for anyone who wants to renew their old furniture.',
    relativeTimeDescription: '8 months ago',
  },
  {
    authorName: 'Nagaraj M',
    rating: 5,
    text: 'Brilliant work done. Many of my furniture for my home is just done good as I expected.',
    relativeTimeDescription: '8 months ago',
  },
  {
    authorName: 'ananda r',
    rating: 5,
    text: 'Good work, very impressive finished.',
    relativeTimeDescription: '8 months ago',
  },
  {
    authorName: 'Thulasidhar Reddy D N',
    rating: 5,
    text: 'Great experience with the shop! The sofa was delivered exactly as promised and matched the expectations perfectly. The delivery was smooth, timely, and hassle-free, and the product quality is excellent. Really happy with the service and professionalism — would definitely recommend them to others.',
    relativeTimeDescription: '9 months ago',
  },
  {
    authorName: 'pm printers',
    rating: 5,
    text: 'Good work very good quality.',
    relativeTimeDescription: '9 months ago',
  },
  {
    authorName: 'Shravanthi Jutur',
    rating: 5,
    text: 'Awesome finishing and quality sofa delivered.',
    relativeTimeDescription: '10 months ago',
  },
  {
    authorName: 'Jyothi Prasad',
    rating: 5,
    text: 'Our old sofa was upholstered and made new in a few days time, a brand new look at a reasonable price. The work done was amazing, efficient and magically beautiful. I am thankful and happy I made the right decision of not buying a new one which would have been extremely expensive.',
    relativeTimeDescription: 'a year ago',
  },
  {
    authorName: 'Surekha Managoli',
    rating: 5,
    text: 'Excellent work with very good finishing. Maintains and completes the work within the said time with great sincere dedication. Honest, sincere, patient and real hard working staff. Professional yet genuine service. Would recommend to my relatives and friends as well.',
    relativeTimeDescription: 'a year ago',
  },
  {
    authorName: 'Krishna Murthy',
    rating: 5,
    text: 'We purchased sofa with bed. The quality of sofa is very good and material used for the sofa is of nice quality. We are much satisfied and work done is very much appreciated.',
    relativeTimeDescription: 'a year ago',
  },
  {
    authorName: 'Vijaynarayanan Panneerselvam',
    rating: 5,
    text: 'We got our Godrej Interio sofa repaired from Yadhu Associates. Shashi sir helped us understand the overall repair process. The price charged was reasonable. The fit and finish was neat. He also allowed us to visit the shop during the repair process. The repair work completed in 4 days. Overall happy with the repair work.',
    relativeTimeDescription: '2 years ago',
  },
  {
    authorName: 'Salesh p',
    rating: 5,
    text: 'Got a customized L shaped lounger made along with a center table, I must say the quality and customization options are exceptionally great. Considering I am over 6 feet tall and triple digits in weight, this sofa is built specifically to support my dimensions and it is very well priced with a definite premium look and feel.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'Rohini Bhan',
    rating: 5,
    text: 'I wanted a plush good looking but cost effective seating unit for my home. I shared a design with Yadhu Associates and gave my time frame. To my delight the unit was just as I expected, material really good, craftsmanship very meticulous and finish top class.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'Keshav C',
    rating: 5,
    text: 'We got our sofas repaired recently. They were really in a very bad shape and we wanted to discard them, but Yadhu Associates assured us that they will repair them. They were completely renewed and are as good and as fresh as newly bought. Thank you Yadhu Associates for the service.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'Din84 Top',
    rating: 5,
    text: 'Fantastic work and super commitments. Their works are amazing and value for money. I highly recommend Yadhu Associates for your customized furniture requirements.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'Vijay Reddy',
    rating: 5,
    text: 'Best quality with reasonable price, very friendly owner, highly recommended for those looking to buy a sofa at an affordable price.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'Giridhar Gopal',
    rating: 5,
    text: 'Excellent job done. Very satisfied. Excellent quality of work. Timely delivery. Strongly recommend.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'Ron',
    rating: 5,
    text: 'The quality of the product is really good. On time delivery also.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'AMAR SAMAL',
    rating: 5,
    text: 'Got L-Shaped Sofa done within time. Good work by the team.',
    relativeTimeDescription: '4 years ago',
  },
  {
    authorName: 'Indira Tm',
    rating: 5,
    text: 'I got my living room sofa customised from Yadhu Associates. The quality and design delivered was up to our 100% satisfaction.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'urmila vijay',
    rating: 5,
    text: 'Best sofa makers and provides professional and affordable sofa repairs, upholstery repair. They tend to make other furnitures also. Very good service.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'suresh reddy',
    rating: 5,
    text: 'Excellent designs, good workmanship and superior quality furnitures customized as per your requirement.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'C C Kumar',
    rating: 5,
    text: 'Excellent quality furnitures & sofas with very affordable pricing. Good people to deal with.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'GangaDevi V',
    rating: 5,
    text: 'Excellent workmanship, beautifully designed and quality furnitures with affordable prices.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'JP NAVEEN',
    rating: 5,
    text: 'Best place for furniture. Worth for money. Finest quality work.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'rajesh jain',
    rating: 5,
    text: 'Wonderful customized product. Workmanship is excellent. Value for money.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'Kumari Sivadasan',
    rating: 5,
    text: 'Good designs and quality, products are durable and worth every penny.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'Rudra Patil',
    rating: 5,
    text: 'Very good quality, best designs, reasonable price.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'Nisha Mol',
    rating: 5,
    text: 'Best variety and good quality sofas.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'Vijay Jayaramu',
    rating: 5,
    text: 'Highly recommend, good quality & reasonable price.',
    relativeTimeDescription: '5 years ago',
  },
  {
    authorName: 'Sourav Kumar Patel',
    rating: 5,
    text: 'Loved furniture.',
    relativeTimeDescription: '6 years ago',
  },
];
