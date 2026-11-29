export interface CityLocation {
  city: string;
  district: string;
  province: string;
  lat: number;
  lng: number;
  areas: string[];
}

export const PAKISTAN_PROVINCES = [
  'Khyber Pakhtunkhwa',
  'Punjab',
  'Islamabad Capital Territory',
  'Sindh',
  'Balochistan',
  'Azad Jammu & Kashmir',
  'Gilgit-Baltistan',
];

export const PAKISTAN_CITIES: CityLocation[] = [
  {
    city: 'Peshawar',
    district: 'Peshawar',
    province: 'Khyber Pakhtunkhwa',
    lat: 34.0151,
    lng: 71.5249,
    areas: ['Hayatabad', 'University Town', 'Saddar', 'Gulbahar', 'Warsak Road', 'Ring Road', 'Dalazak Road', 'Board Bazar', 'Tehkal', 'Kohat Road'],
  },
  {
    city: 'Mardan',
    district: 'Mardan',
    province: 'Khyber Pakhtunkhwa',
    lat: 34.1986,
    lng: 72.0404,
    areas: ['Sheikh Maltoon Town', 'Baghdada', 'Par Hoti', 'Takht Bhai', 'Nowshera Road', 'Bicket Gunj'],
  },
  {
    city: 'Nowshera',
    district: 'Nowshera',
    province: 'Khyber Pakhtunkhwa',
    lat: 34.0153,
    lng: 71.9747,
    areas: ['Nowshera Cantt', 'Pabbi', 'Akora Khattak', 'Risalpur', 'Hakimabad', 'Amangarh'],
  },
  {
    city: 'Swat',
    district: 'Swat',
    province: 'Khyber Pakhtunkhwa',
    lat: 34.7717,
    lng: 72.3602,
    areas: ['Mingora', 'Saidu Sharif', 'Fizagat', 'Kabal', 'Matta', 'Khwazakhela', 'Kanju Township'],
  },
  {
    city: 'Abbottabad',
    district: 'Abbottabad',
    province: 'Khyber Pakhtunkhwa',
    lat: 34.1688,
    lng: 73.2215,
    areas: ['Jinnahabad', 'Mandian', 'Supply Bazar', 'Nawan Shehr', 'Havelian', 'Mirpur'],
  },
  {
    city: 'Swabi',
    district: 'Swabi',
    province: 'Khyber Pakhtunkhwa',
    lat: 34.1202,
    lng: 72.4698,
    areas: ['Swabi City', 'Topi', 'Lahor', 'Zaida', 'Shah Mansoor'],
  },
  {
    city: 'Kohat',
    district: 'Kohat',
    province: 'Khyber Pakhtunkhwa',
    lat: 33.5889,
    lng: 71.4429,
    areas: ['Kohat Cantt', 'KDA Township', 'Jungle Khel', 'Ustarzai', 'Lachi'],
  },
  {
    city: 'Islamabad',
    district: 'Islamabad',
    province: 'Islamabad Capital Territory',
    lat: 33.6844,
    lng: 73.0479,
    areas: ['F-6', 'F-7', 'F-8', 'F-10', 'F-11', 'G-9', 'G-10', 'G-11', 'G-13', 'I-8', 'I-10', 'Bahria Enclave', 'DHA Islamabad', 'Chak Shahzad', 'Bani Gala', 'Tarnol'],
  },
  {
    city: 'Rawalpindi',
    district: 'Rawalpindi',
    province: 'Punjab',
    lat: 33.5651,
    lng: 73.0169,
    areas: ['Saddar', 'Satellite Town', 'Bahria Town', 'Chaklala Scheme III', 'Peshawar Road', 'Adiala Road', 'Gulraiz', 'Murree Road', 'Shamsabad'],
  },
  {
    city: 'Lahore',
    district: 'Lahore',
    province: 'Punjab',
    lat: 31.5204,
    lng: 74.3587,
    areas: ['Gulberg', 'DHA Lahore', 'Model Town', 'Johar Town', 'Bahria Town', 'Allama Iqbal Town', 'Wapda Town', 'Cantt', 'Shahdara', 'Samanabad'],
  },
  {
    city: 'Faisalabad',
    district: 'Faisalabad',
    province: 'Punjab',
    lat: 31.4504,
    lng: 73.1350,
    areas: ['Peoples Colony', 'D Ground', 'Madina Town', 'Samanabad', 'Gulberg', 'Jaranwala Road'],
  },
  {
    city: 'Multan',
    district: 'Multan',
    province: 'Punjab',
    lat: 30.1575,
    lng: 71.5249,
    areas: ['Cantt', 'Model Town', 'Gulgasht Colony', 'Shah Rukn-e-Alam', 'Bosan Road', 'DHA Multan'],
  },
  {
    city: 'Gujranwala',
    district: 'Gujranwala',
    province: 'Punjab',
    lat: 32.1877,
    lng: 74.1945,
    areas: ['Satellite Town', 'Model Town', 'DC Colony', 'Peoples Colony', 'Master City'],
  },
  {
    city: 'Sialkot',
    district: 'Sialkot',
    province: 'Punjab',
    lat: 32.4945,
    lng: 74.5229,
    areas: ['Cantt', 'Model Town', 'Kashmir Road', 'Paris Road', 'Rangpura'],
  },
  {
    city: 'Karachi',
    district: 'Karachi',
    province: 'Sindh',
    lat: 24.8607,
    lng: 67.0011,
    areas: ['Clifton', 'DHA Karachi', 'Gulshan-e-Iqbal', 'Gulistan-e-Jauhar', 'North Nazimabad', 'PECHS', 'Saddar', 'Korangi', 'Malir', 'Scheme 33'],
  },
  {
    city: 'Hyderabad',
    district: 'Hyderabad',
    province: 'Sindh',
    lat: 25.3960,
    lng: 68.3578,
    areas: ['Latifabad', 'Qasimabad', 'Saddar', 'Auto Bhan Road', 'Hirabad'],
  },
  {
    city: 'Quetta',
    district: 'Quetta',
    province: 'Balochistan',
    lat: 30.1798,
    lng: 66.9750,
    areas: ['Cantt', 'Satellite Town', 'Jinnah Town', 'Samungli Road', 'Sariab Road'],
  },
  {
    city: 'Muzaffarabad',
    district: 'Muzaffarabad',
    province: 'Azad Jammu & Kashmir',
    lat: 34.3700,
    lng: 73.4711,
    areas: ['Chattar', 'Plate', 'Chehla Bandi', 'Domel', 'Upper Adda'],
  },
  {
    city: 'Gilgit',
    district: 'Gilgit',
    province: 'Gilgit-Baltistan',
    lat: 35.9208,
    lng: 74.3089,
    areas: ['Jutial', 'Danyor', 'Konodas', 'Kashrote', 'Baseen'],
  },
];

export function getCityCoords(cityName: string): { lat: number; lng: number } | null {
  const found = PAKISTAN_CITIES.find((c) => c.city.toLowerCase() === cityName.toLowerCase());
  return found ? { lat: found.lat, lng: found.lng } : null;
}

export function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}
