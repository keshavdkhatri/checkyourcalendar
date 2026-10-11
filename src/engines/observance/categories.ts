import { ObservanceEngine } from './engine';
import { type Observance, ObservanceType } from './types';

export interface ObservanceCategoryInfo {
  id: string;
  name: {
    en: string;
    hi: string;
    gu: string;
  };
  shortDescription: {
    en: string;
    hi: string;
    gu: string;
  };
  icon: string;
}

export const OBSERVANCE_CATEGORIES: ObservanceCategoryInfo[] = [
  {
    id: 'hindu',
    name: {
      en: 'Hindu Observances & Festivals',
      hi: 'हिंदू पर्व एवं त्योहार',
      gu: 'હિન્દુ તહેવારો અને પર્વો'
    },
    shortDescription: {
      en: 'Explore sacred festivals, vrat fasts, and lunisolar observances calculated using Vikram Samvat and traditional Vedic Panchang.',
      hi: 'विक्रम संवत और वैदिक पंचांग पर आधारित पारंपरिक हिंदू त्योहारों, व्रतों और सांस्कृतिक पर्वों की तिथियां व महत्व समझें।',
      gu: 'વિક્રમ સંવત અને પંચાંગ આધારિત પારંપરિક હિન્દુ તહેવારો, વ્રત અને સાંસ્કૃતિક પર્વોની તારીખો અને મહત્વ સમજો.'
    },
    icon: 'temple_hindu'
  },
  {
    id: 'islamic',
    name: {
      en: 'Islamic Observances & Holy Days',
      hi: 'इस्लामिक पर्व एवं पावन दिवस',
      gu: 'ઇસ્લામિક પર્વો અને પવિત્ર દિવસો'
    },
    shortDescription: {
      en: 'Discover sacred Islamic holy days, Hijri calendar milestones, and Eid celebrations determined by lunar civil reckoning.',
      hi: 'हिजरी कैलेंडर और चंद्र गणना पर आधारित पावन इस्लामिक दिनों, ईद और प्रमुख ऐतिहासिक पर्वों का विवरण देखें।',
      gu: 'હિજરી કેલેન્ડર અને ચંદ્ર ગણતરી આધારિત પવિત્ર ઇસ્લામિક દિવસો, ઈદ અને મુખ્ય ઐતિહાસિક પર્વોની વિગત જુઓ.'
    },
    icon: 'mosque'
  },
  {
    id: 'jewish',
    name: {
      en: 'Jewish Holidays & Festivals',
      hi: 'यहूदी पर्व एवं त्योहार',
      gu: 'યહૂદી તહેવારો અને પર્વો'
    },
    shortDescription: {
      en: 'Explore Hebrew lunisolar calendar holy days, solemn fasts, and joyous biblical celebrations including Rosh Hashanah, Yom Kippur, and Hanukkah.',
      hi: 'हिब्रू लूनिसोलर कैलेंडर पर आधारित प्रमुख यहूदी त्योहारों, उपवासों और पावन दिनों (रोश हशनाह, योम किप्पुर, हनुक्का आदि) की तिथियां देखें।',
      gu: 'હિબ્રૂ લ્યુનિસોલર કેલેન્ડર આધારિત મુખ્ય યહૂદી તહેવારો, ઉપવાસો અને પવિત્ર દિવસો (રોશ હશનાહ, યોમ કિપ્પુર, હનુક્કા વગેરે) ની તારીખો જુઓ.'
    },
    icon: 'synagogue'
  },
  {
    id: 'persian',
    name: {
      en: 'Persian & Solar Hijri Observances',
      hi: 'पारसी एवं ईरानी सांस्कृतिक पर्व',
      gu: 'પારસી અને ઈરાની સાંસ્કૃતિક પર્વો'
    },
    shortDescription: {
      en: 'Discover seasonal celebrations rooted in ancient Persian and Iranian heritage, including Nowruz (New Year) and Shab-e-Yalda (Winter Solstice).',
      hi: 'सौर हिजरी और प्राचीन ईरानी परंपराओं पर आधारित सांस्कृतिक पर्वों, जैसे नवरोज़ और शब-ए-यल्दा, की खगोलीय गणना और सांस्कृतिक महत्व समझें।',
      gu: 'સૌર હિજરી અને પ્રાચીન ઈરાની પરંપરાઓ આધારિત સાંસ્કૃતિક પર્વો, જેમ કે નવરોઝ અને શબ-એ-યલ્દા, ની ખગોળીય ગણતરી અને સાંસ્કૃતિક મહત્વ સમજો.'
    },
    icon: 'wb_sunny'
  },
  {
    id: 'christian',
    name: {
      en: 'Christian Liturgical Observances',
      hi: 'ईसाई पर्व एवं पावन दिवस',
      gu: 'ખ્રિસ્તી પર્વો અને પવિત્ર દિવસો'
    },
    shortDescription: {
      en: 'Explore Western Christian liturgical feasts, Easter computus calculations, Christmas, and Eastern Coptic and Ethiopian holy days.',
      hi: 'ईस्टर, गुड फ्राइडे, क्रिसमस तथा कॉप्टिक और इथियोपियन परंपराओं के पावन पर्वों की तिथियां व खगोलीय काल-गणना जानें।',
      gu: 'ઇસ્ટર, ગુડ ફ્રાઈડે, ક્રિસમસ તેમજ કોપ્ટિક અને ઇથિયોપિયન પરંપરાઓના પવિત્ર પર્વોની તારીખો અને કાળગણના જાણો.'
    },
    icon: 'church'
  },
  {
    id: 'national',
    name: {
      en: 'National & International Observances',
      hi: 'राष्ट्रीय एवं अंतरराष्ट्रीय दिवस',
      gu: 'રાષ્ટ્રીય અને આંતરરાષ્ટ્રીય દિવસો'
    },
    shortDescription: {
      en: 'Explore national public holidays, civil new years, UN international observances, and global civic commemorations.',
      hi: 'राष्ट्रीय सार्वजनिक अवकाश, नागरिक दिवस, संयुक्त राष्ट्र (UN) अंतरराष्ट्रीय दिवस और वैश्विक स्मरणोत्सवों की सूची देखें।',
      gu: 'રાષ્ટ્રીય જાહેર રજાઓ, નાગરિક દિવસો, સંયુક્ત રાષ્ટ્ર (UN) આંતરરાષ્ટ્રીય દિવસો અને વૈશ્વિક સ્મૃતિ દિવસોની યાદી જુઓ.'
    },
    icon: 'flag'
  }
];

export function getCategoryInfo(categoryId: string): ObservanceCategoryInfo | undefined {
  return OBSERVANCE_CATEGORIES.find(c => c.id === categoryId);
}

export function getObservancesForCategory(categoryId: string): Observance[] {
  const all = ObservanceEngine.getAllObservances();

  switch (categoryId) {
    case 'hindu':
      return all.filter(obs => {
        const t = obs.traditions.map(x => x.toLowerCase());
        return obs.calendar === 'hindu-vikram' || t.some(x => x.includes('hindu') || x.includes('jain') || x.includes('sikh'));
      });

    case 'islamic':
      return all.filter(obs => {
        const t = obs.traditions.map(x => x.toLowerCase());
        return obs.calendar === 'islamic-civil' || t.some(x => x.includes('islamic') || x.includes('muslim'));
      });

    case 'jewish':
      return all.filter(obs => {
        const t = obs.traditions.map(x => x.toLowerCase());
        return obs.calendar === 'hebrew' || t.some(x => x.includes('jewish') || x.includes('judaism'));
      });

    case 'persian':
      return all.filter(obs => {
        const t = obs.traditions.map(x => x.toLowerCase());
        return obs.calendar === 'persian' || t.some(x => x.includes('persian') || x.includes('zoroastrian'));
      });

    case 'christian':
      return all.filter(obs => {
        const t = obs.traditions.map(x => x.toLowerCase());
        return (
          obs.calendar === 'coptic' ||
          obs.calendar === 'ethiopic' ||
          t.some(x => x.includes('christian') || x.includes('coptic') || x.includes('ethiopian orthodox'))
        );
      });

    case 'national':
      return all.filter(obs => {
        const t = obs.traditions.map(x => x.toLowerCase());
        const cal = obs.calendar.toLowerCase();

        // Exclude purely religious faith calendars
        if (['islamic-civil', 'hebrew', 'coptic', 'ethiopic'].includes(cal)) {
          return false;
        }
        if (t.some(x => x.includes('islamic') || x.includes('jewish') || x.includes('persian') || x.includes('christian'))) {
          return false;
        }

        return (
          obs.type === ObservanceType.NATIONAL_HOLIDAY ||
          obs.type === ObservanceType.INTERNATIONAL_DAY ||
          obs.type === ObservanceType.COMMEMORATION ||
          cal === 'indian-saka' ||
          cal === 'gregorian' ||
          t.some(x =>
            x.includes('national') ||
            x.includes('civic') ||
            x.includes('international') ||
            x.includes('unesco') ||
            x.includes('un ') ||
            x.includes('secular')
          )
        );
      });

    default:
      return [];
  }
}
