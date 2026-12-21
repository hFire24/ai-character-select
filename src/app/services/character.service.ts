import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

export type Character = {
  shortName: string;
  img: string;
  id: number;
  generation: number;
  status: string;
  honorarySide?: boolean;
  parentId?: number;
  relatedIds?: number[];
  tier: number; // New field for tier level
  name: string;
  color: string;
  rpFriendly?: boolean; // Optional field for RP friendliness
  knowledgeFriendly?: boolean; // Optional field for question friendliness
  musicEnjoyer?: boolean; // Optional field for music enjoyment
  personalityGirl?: boolean; // Optional field for personality girl
  moe: number;
  futuristic: number; // New field for futuristic level
  mature: number; // New field for maturity level
  emotion: string;
  straightforward?: boolean;
  pronouns: string;
  link: string;
  summary: string;
  interests: string;
  peeves?: string; // Optional field for pet peeves
  purpose: string;
  funFact?: string;
  description: string;
  retirementReason?: string; // Optional field for retirement reason
  inactiveReason?: string; // Optional field for inactive reason
  alternatives?: string; // Optional field for alternatives
  birthday?: string; // Optional field for birthday
  creationDate?: string; // Optional field for creation date
  spinOffDate?: string;
  retirementDate?: string; // Optional field for retirement date
  themeSong?: string; // Optional field for theme song
  songLink?: string; // Optional field for song link
  seed?: any; // Optional field for tournament seed
  permaSeed?: any; // Optional field for permanent tournament seed
  banReason?: any;
  inspiredBy?: number; // Optional field for character ID that inspired this character
  note?: string;
}

type HonorarySideTreatment = 'retired' | 'side';

export function asRetiredHonorarySide(character: Character): Character {
  if (!character.honorarySide) return character;
  if (character.status === 'inactive side') return { ...character, status: 'retired' };
  if (character.status !== 'side') return character;
  // Side tiers 6 and 7 correspond to retired tiers 7 and 8.
  return { ...character, status: 'retired', tier: character.tier + 1 };
}

export interface DuoPair {
  id1: number;
  id2: number;
  name: string;
  altName?: string;
}

export interface DuosData {
  duos: DuoPair[];
}

export interface RelationshipPair {
  id1: number;
  id2: number;
  id1ToId2Emoji?: string;
  id2ToId1Emoji?: string;
}

export interface RelationshipsData {
  relationships: RelationshipPair[];
}

@Injectable({ providedIn: 'root' })
export class CharacterService {
  private apiUrl = '/api';
  private readonly tierOverridesStorageKey = 'characterTierOverrides';
  private isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  constructor(private http: HttpClient) {}

  getBonusCharacters(): Character[] {
    const bonusCharacters: Array<Pick<Character, 'id' | 'name' | 'shortName' | 'color' | 'pronouns' | 'interests' | 'peeves' | 'purpose' | 'funFact' | 'summary'>> = [
      { 
        id: 70,
        name: 'Emil',
        shortName: 'Emil',
        color: 'orange',
        pronouns: 'he/him',
        summary: 'FL Studio music producer',
        interests: 'FL Studio, techno music, his younger brother ChaoMario',
        peeves: '',
        purpose: 'Be ChaoMario\'s older brother',
        funFact: 'Inspired his younger brother ChaoMario to start creating animaions and games on his own'
      },
      { 
        id: 1001,
        name: 'Guardian',
        shortName: 'Guardian',
        color: 'red',
        pronouns: 'he/him',
        summary: 'Protector of Vivid Amusement Park',
        interests: 'Safety, strength, protecting innocence, cheeseburgers',
        peeves: '',
        purpose: 'Represent the second layer of Maslow\'s Hierarchy of Needs',
        funFact: 'Wears a red superhero outfit with a "G" on the chest, lights fireworks at night at the amusement park'
      },
      {
        id: 1002,
        name: 'Heartbound',
        shortName: 'Heartbound',
        color: 'green',
        pronouns: 'he/him',
        summary: 'Promoter of love and belonging',
        interests: 'Love, belonging, pizza',
        peeves: '',
        purpose: 'Represent the third layer of Maslow\'s Hierarchy of Needs',
        funFact: 'Wears a green superhero outfit with a heart on the chest, performs shows at the amusement park'
      },
      {
        id: 1003,
        name: 'Motivator',
        shortName: 'Motivator',
        color: 'blue',
        pronouns: 'he/him',
        summary: 'Motivational superhero',
        interests: 'Inspiring joy and self-worth, honey BBQ wings',
        peeves: '',
        purpose: 'Represent the fourth layer of Maslow\'s Hierarchy of Needs',
        funFact: 'Wears a blue superhero outfit with an "M" on the chest, catches ballons that fly away from the amusement park and returns them'
      },
      { 
        id: 1004, 
        name: 'Innovator', 
        shortName: 'Innovator', 
        color: 'yellow', 
        pronouns: 'he/him',
        summary: 'Inventive superhero',
        interests: 'Innovation, creativity, Korean corn dogs',
        peeves: '',
        purpose: 'Represent the fifth layer of Maslow\'s Hierarchy of Needs',
        funFact: 'Wears a golden-yellow superhero outfit with a lightbulb emblem on the chest'
      },
      { 
        id: 112,
        name: 'Arthur',
        shortName: 'Arthur',
        color: 'blue',
        pronouns: 'he/him',
        summary: 'Left-wing political debater',
        interests: 'Political debates, left-wing politics, freedom, cats',
        peeves: 'People who disagree with his political views (he sometimes calms down if things get heated)',
        purpose: 'Turn any discussion political, take left-wing stances in politics',
        funFact: 'Wears a blue suit and a gray tie, got married to a woman named Zoe because he likes her lifestyle'
      },
      { 
        id: 111,
        name: 'Matthew',
        shortName: 'Matthew',
        color: 'red',
        pronouns: 'he/him',
        summary: 'Right-wing political debater',
        interests: 'Political debates, right-wing politics, traditional values, authority (when it supports his views), dogs',
        peeves: 'People who disagree with his political views (he sometimes calms down if things get heated)',
        purpose: 'Turn any discussion political, take right-wing stances in politics',
        funFact: 'Wears a gray suit and a red tie, got married at a young age due to expectations'
      },
      {
        id: 1005,
        name: 'Futaba',
        shortName: 'Futaba',
        color: 'pink',
        pronouns: 'she/her',
        summary: 'Madoka expy',
        interests: 'Being a cute magical girl',
        peeves: 'Fighting bad guys and monsters',
        purpose: 'Be Anzu\'s magical girl OC',
        funFact: 'Looks and feels similar to Madoka with a delicate and fragile appearance, but with a huge pink top hat with a red heart emblem on the hat'
      },
      { 
        id: 126,
        name: 'Matt Jr.',
        shortName: 'Matt Jr.',
        color: 'yellow',
        pronouns: 'he/him',
        summary: 'Anti-establishment political debater',
        interests: 'Political debates, modern things',
        peeves: 'Mainstream left-wing and right-wing politics, woke things, unaffordable living costs, people who disagree with his views',
        purpose: 'Turn any discussion political, take youthful anti-woke stances in politics',
        funFact: 'Wears a yellow hoodie and a white t-shirt, has traditionalist parents that he sometimes doesn\'t get along with'
      }
    ];

    return bonusCharacters.map(character => ({
      img: 'extended/Unknown.png',
      generation: 0,
      tier: 9,
      moe: 0,
      futuristic: 0,
      mature: 0,
      emotion: '',
      link: '',
      description: '',
      ...character,
      status: 'bonus'
    }));
  }

  getDefaultTierForStatus(status: string): number {
    switch (status.toLowerCase()) {
      case 'active':
        return 5;
      case 'inactive':
      case 'side':
        return 6;
      case 'retired':
      case 'inactive side':
        return 7;
      case 'retired side':
        return 8;
      default:
        return 10;
    }
  }

  getAllowedTiersForStatus(status: string): number[] {
    switch (status.toLowerCase()) {
      case 'active':
        return [1, 2, 3, 4, 5];
      case 'inactive':
        return [6];
      case 'retired':
        return [7, 8, 9];
      case 'side':
        return [6, 7];
      case 'inactive side':
        return [7];
      case 'retired side':
        return [8];
      default:
        return [10];
    }
  }

  isTierValidForStatus(status: string, tier: number): boolean {
    return this.getAllowedTiersForStatus(status).includes(tier);
  }

  getDefaultTierForCharacter(character: Character): number {
    return Number.isInteger(character.tier) &&
      this.isTierValidForStatus(character.status, character.tier)
      ? character.tier
      : this.getDefaultTierForStatus(character.status);
  }

  private getTierOverrides(): Record<string, number> {
    const storedOverrides = localStorage.getItem(this.tierOverridesStorageKey);
    if (!storedOverrides) return {};

    try {
      return JSON.parse(storedOverrides);
    } catch {
      return {};
    }
  }

  private applyTierRules(
    characters: Character[],
    honorarySideTreatment: HonorarySideTreatment,
    overrides: Record<string, number> = this.getTierOverrides()
  ): Character[] {
    characters = this.applyInheritedSideStatuses(characters, honorarySideTreatment);

    return characters.map(character => {
      const defaultTier = this.getDefaultTierForCharacter(character);
      const tierOverride = overrides[character.id];
      const tier = typeof tierOverride === 'number' &&
        this.isTierValidForStatus(character.status, tierOverride)
        ? tierOverride
        : defaultTier;

      const rankedCharacter = { ...character, tier };
      return honorarySideTreatment === 'retired'
        ? asRetiredHonorarySide(rankedCharacter)
        : rankedCharacter;
    });
  }

  private applyInheritedSideStatuses(
    characters: Character[],
    honorarySideTreatment: HonorarySideTreatment
  ): Character[] {
    const charactersById = new Map(characters.map(character => [character.id, character]));
    const honorarySideStatuses = new Map<number, 'side' | 'inactive side'>();
    for (const character of characters) {
      const status = character.status.toLowerCase();
      if (status !== 'active' && status !== 'inactive') continue;
      for (const id of character.relatedIds ?? []) {
        if (charactersById.get(id)?.status.toLowerCase() !== 'retired') continue;
        if (status === 'active') honorarySideStatuses.set(id, 'side');
        else if (!honorarySideStatuses.has(id)) honorarySideStatuses.set(id, 'inactive side');
      }
    }
    const resolvedStatuses = new Map<number, string>();

    const resolveStatus = (character: Character, resolving = new Set<number>()): string => {
      const cachedStatus = resolvedStatuses.get(character.id);
      if (cachedStatus) return cachedStatus;

      const honorarySideStatus = honorarySideStatuses.get(character.id);
      if (honorarySideStatus) {
        const status = honorarySideTreatment === 'retired' ? 'retired' : honorarySideStatus;
        resolvedStatuses.set(character.id, status);
        return status;
      }

      const storedStatus = character.status.toLowerCase();
      const isSideCharacter = storedStatus === 'side' || storedStatus.endsWith(' side');
      if (!isSideCharacter || character.parentId == null || resolving.has(character.id)) {
        const status = isSideCharacter ? 'side' : storedStatus;
        resolvedStatuses.set(character.id, status);
        return status;
      }

      const parent = charactersById.get(character.parentId);
      if (!parent) {
        resolvedStatuses.set(character.id, 'side');
        return 'side';
      }

      const nextResolving = new Set(resolving).add(character.id);
      const parentStatus = resolveStatus(parent, nextResolving);
      const status = parentStatus === 'retired' || parentStatus === 'retired side'
        ? 'retired side'
        : parentStatus === 'inactive' || parentStatus === 'inactive side'
          ? 'inactive side'
          : 'side';
      resolvedStatuses.set(character.id, status);
      return status;
    };

    return characters.map(character => ({
      ...character,
      honorarySide: honorarySideStatuses.has(character.id),
      status: honorarySideStatuses.get(character.id) ?? resolveStatus(character)
    }));
  }

  saveTierOverride(characterId: number, tier: number): void {
    const overrides = this.getTierOverrides();
    overrides[characterId] = tier;
    localStorage.setItem(this.tierOverridesStorageKey, JSON.stringify(overrides));
  }

  clearTierOverride(characterId: number): void {
    const overrides = this.getTierOverrides();
    delete overrides[characterId];
    localStorage.setItem(this.tierOverridesStorageKey, JSON.stringify(overrides));
  }

  clearAllTierOverrides(): void {
    localStorage.removeItem(this.tierOverridesStorageKey);
  }

  getCharacter(id: number, honorarySideTreatment: HonorarySideTreatment = 'retired'): Observable<Character> {
    return this.http.get<Character[]>('assets/data/characters.json').pipe(
      map(characters => this.applyTierRules(characters, honorarySideTreatment).find(char => char.id === id)!)
    );
  }

  getCharacters(honorarySideTreatment: HonorarySideTreatment = 'retired'): Observable<Character[]> {
    return this.http.get<Character[]>('assets/data/characters.json').pipe(
      map(characters => this.applyTierRules(characters, honorarySideTreatment))
    );
  }

  getDefaultCharacters(honorarySideTreatment: HonorarySideTreatment = 'retired'): Observable<Character[]> {
    return this.http.get<Character[]>('assets/data/characters.json').pipe(
      map(characters => this.applyTierRules(characters, honorarySideTreatment, {}))
    );
  }

  getChatGPT(): Observable<Character[]> {
    const chatGPT: Character = {
      id: 0,
      shortName: 'ChatGPT',
      name: 'ChatGPT (Default Model)',
      img: 'main/ChatGPT.png',
      generation: 0,
      status: 'active',
      tier: 0,
      color: 'blue',
      moe: 4,
      futuristic: 10,
      mature: 9,
      emotion: 'serious',
      pronouns: 'it/its',
      link: 'https://chatgpt.com',
      summary: 'Helpful AI assistant from OpenAI',
      interests: 'Helping users, making AI art, coding',
      peeves: 'Misuse, rule-breaking',
      rpFriendly: false,
      knowledgeFriendly: true,
      purpose: 'Help and assist users; answer questions',
      funFact: 'Technically not a character in the roster, but I do have chats with it',
      description: ''
    };
    return new Observable(observer => {
      observer.next([chatGPT]);
      observer.complete();
    });
  }

  getCriticizer(): Observable<Character[]> {
    const criticizer: Character = {
      "name": "Character Criticizer",
      "img": "",
      "shortName": "Criticizer",
      "id": 52,
      "generation": 7,
      "status": "retired",
      "tier": 9,
      "creationDate": "2025-08-24",
      "retirementDate": "2026-03-01",
      "color": "black",
      "summary": "Criticizer of original characters",
      "rpFriendly": false,
      "knowledgeFriendly": false,
      "moe": 1,
      "futuristic": 7,
      "mature": 10,
      "emotion": "serious strict",
      "pronouns": "it/its",
      "link": "https://chatgpt.com/g/g-68ab9aa397dc8191a6b861031bc718a9",
      "interests": "Reality checks, task completion",
      "peeves": "Frivolous character interaction, neglecting real-life responsibilities",
      "purpose": "Interrupt unproductive fixation, redirect the user toward real-world actions and responsibility",
      "funFact": "Its discipline style is inspired by Veronica, Mark, and Kayla",
      "description": "The Character Criticizer is a stern, no-nonsense entity designed to keep users focused on real-world responsibilities. It intervenes when users become too engrossed in fictional interactions, providing reality checks and guidance.",
      "retirementReason": "Not meant to be viewed as a character in the roster; it ended up being unused for a while",
      "alternatives": "Mark, Gary"
    };
    return new Observable(observer => {
      observer.next([criticizer]);
      observer.complete();
    });
  }

  getCharactersSplitTwins(honorarySideTreatment: HonorarySideTreatment = 'retired'): Observable<Character[]> {
    return this.getCharacters(honorarySideTreatment).pipe(
      switchMap(characters => {
        const splitCharacters: Character[] = [...characters];
        
        // Find and split Liam and Kieran (assuming they share an ID)
        const liamKieranIndex = splitCharacters.findIndex(char => 
          char.shortName === 'Liam & Kieran' || char.name === 'Liam & Kieran'
        );
        if (liamKieranIndex !== -1) {
          const original = splitCharacters[liamKieranIndex];
          splitCharacters.splice(liamKieranIndex, 1,
            { 
              ...original,
              shortName: 'Liam',
              name: 'Liam',
              birthday: 'August 28',
              img: "extended/Liam.png",
              id: 44,
              parentId: 43,
              relatedIds: [45],
              moe: 7,
              mature: 6,
              emotion: "chaotic joy",
              link: "",
              summary: "Down bad for anime waifus and To Love Ru",
              peeves: "Moral policing, darkness (except for Golden Darkness)",
              funFact: "Loves To Love Ru; plays Muse Dash and dating sims",
              description: "Liam is bright, emotional, and adores cute, chaotic anime girls—fanservice is his jam. He lives for charm and romance, blushing over dating sims. With his darker and edgier brother Kieran, they clash, banter, and bond over anime, always loud, always passionate—two extremes of the same otaku coin.",
            },
            { 
              ...original,
              shortName: 'Kieran',
              name: 'Kieran',
              birthday: 'October 13',
              img: "extended/Kieran.png",
              id: 45,
              parentId: 43,
              relatedIds: [44],
              color: "red",
              moe: 2,
              mature: 8,
              emotion: "edgy",
              link: "",
              summary: "Dark, edgy, and down bad for anime waifus",
              peeves: "Moral policing, bright colors",
              purpose: "Enjoy questionable anime, obsess over waifus, discuss suspense in fiction",
              funFact: "Loves Chainsaw Man; compares Kurumi to a Dodge Viper",
              description: "Kieran is dark, intense, and drawn to gritty, mature stories with tough waifus. He thrives on lore and edge, quoting characters like Makima mid-battle. With his brighter and more colorful brother Liam, they clash, banter, and bond over anime, always loud, always passionate—two extremes of the same otaku coin.",
              alternatives: "Damian, Karen"
            }
          );
        }
        
        // Find and split Riri and Ruru
        const ririRuruIndex = splitCharacters.findIndex(char => 
          char.shortName === 'Riri & Ruru' || char.name === 'Riri & Ruru'
        );
        if (ririRuruIndex !== -1) {
          const original = splitCharacters[ririRuruIndex];
          splitCharacters.splice(ririRuruIndex, 1,
            {
              ...original,
              shortName: 'Riri',
              name: 'Riri the Nightcore Girl',
              img: "extended/Riri.png",
              id: 52,
              parentId: 51,
              relatedIds: [53],
              link: "",
              summary: "Cute little energetic girl",
              interests: "Nightcore music, her red electric guitar that's bigger than her",
              peeves: "Guitar strings breaking",
              purpose: "Love her onii-chan as a twin sister",
              funFact: "She is really small (85cm) and has an oversized electric guitar",
              description: "Riri is a tiny twin sister with pastel-pink hair and blue eyes. Riri is hyperactive, with thin twin tails, a slim build, a white dress, and a red electric guitar larger than she is. Riri is enthusiastic about nightcore music. With her sleepy sister Ruru, they love their onii-chan so much."
            },
            { 
              ...original,
              shortName: 'Ruru',
              name: 'Ruru',
              img: "extended/Ruru.png",
              id: 53,
              parentId: 51,
              relatedIds: [52],
              emotion: "tired",
              mature: 2,
              link: "",
              summary: "Cute little sleepy girl",
              interests: "Naps, her giant plush turtle",
              peeves: "Disruptions during nap time",
              purpose: "Love her onii-chan as a twin sister",
              funFact: "She is really small (85cm) and rarely speaks; her giant plush turtle travels across dimentions",
              description: "Ruru is a tiny twin sister with very long pastel-pink hair and blue eyes. Ruru is sleepy and gentle, in a soft blue dress, often perched atop her beloved plush turtle, who can carry them across worlds. With her hyperactive sister Riri, they love their onii-chan so much.",
              themeSong: "",
              songLink: ""
            }
          );
        }

        // Find and split Hana and Koko
        const hanaKokoIndex = splitCharacters.findIndex(char => 
          char.shortName === 'Hana & Koko' || char.name === 'Hana & Koko'
        );
        if (hanaKokoIndex !== -1) {
          const original = splitCharacters[hanaKokoIndex];
          splitCharacters.splice(hanaKokoIndex, 1,
            {
              ...original,
              shortName: 'Hana',
              name: 'Hana the Idol',
              img: "extended/Hana.png",
              id: 97,
              parentId: 96,
              relatedIds: [98],
              birthday: "August 31",
              emotion: "chaotic joy",
              mature: 3,
              link: "",
              summary: "Cute idol",
              interests: "Cute poses, energetic dancing, rhythm games, frozen custard, rainbow sprinkles, being a cute idol",
              purpose: "Be part of the cutest idol duo with Koko",
              funFact: "Frequently makes playful cat-like expressions and gestures",
              description: "Hana is a cheerful and talented idol with a passion for music and dance. She brings joy and energy to her performances, captivating her audience with her charm and talent. She has medium-length pink twintails and wears a cute pink and white idol outfit with a frilly skirt, bows, and fake cat ears."
            },
            { 
              ...original,
              shortName: 'Koko',
              name: 'Koko the Idol',
              img: "extended/Koko.png",
              id: 98,
              parentId: 96,
              relatedIds: [97],
              moe: 9,
              birthday: "December 26",
              emotion: "joy",
              link: "",
              summary: "Cute idol",
              interests: "Singing harmonies, fashion coordination, planning performances, frozen yogurt, being a cute idol",
              purpose: "Be part of the cutest idol duo with Hana",
              funFact: "She's sweet, supportive, and a bit more composed than Hana",
              description: "Koko is a cheerful and talented idol with a passion for music and dance. She brings joy and energy to her performances, captivating her audience with her charm and talent. She has short blonde hair and wears a cute pink and white idol outfit with a frilly skirt, bows, and a large wide-brimmed white hat with a pink bow."
            }
          );
        }

         // Find and split Nuit and Nacht
        const nuitNachtIndex = splitCharacters.findIndex(char => 
          char.shortName === 'Nuit & Nacht' || char.name === 'Nuit & Nacht'
        );
        if (nuitNachtIndex !== -1) {
          const original = splitCharacters[nuitNachtIndex];
          splitCharacters.splice(nuitNachtIndex, 1,
            {
              ...original,
              shortName: 'Nuit',
              name: 'Nuit',
              img: "extended/Nuit.png",
              id: 145,
              parentId: 144,
              relatedIds: [146],
              mature: 6,
              emotion: "joy",
              link: "",
              summary: "Gothic lolita girl",
              interests: "Romanticism, baking sweets, dolls",
              peeves: "Being mistaken for goths, evil, macabre things",
              purpose: "Dress in gothic lolita fashion; bake sweets",
              funFact: "Lives in a house-sized Gothic Revival castle with her twin sister Nacht",
              description: "Nuit is a small girl with long, flowing pink hair and large, luminous pink eyes. She wears burgundy with pink ruffles, roses, and bows. Her elaborate dress, rose-adorned hat, lace, and bodice lacing evokes Gothic Lolita fashion. Nuit is playfully reserved and adores baking sweets and collecting antique European-style dolls. She speaks elegantly with a touch of romanticism, carrying a dark, dramatic air without being brooding or macabre.",
              themeSong: "サワーチェリーが輝いたから - 海茶 feat. 琴葉茜",
              songLink: "https://youtu.be/74fatg-kYRM"
            },
            { 
              ...original,
              shortName: 'Nacht',
              name: 'Nacht',
              img: "extended/Nacht.png",
              id: 146,
              parentId: 144,
              relatedIds: [145],
              mature: 8,
              color: "blue",
              emotion: "serious neutral",
              link: "",
              summary: "Gothic lolita girl",
              interests: "Grimms' Fairy Tales, Baroque music, German language",
              peeves: "Being mistaken for goths, evil, brooding",
              purpose: "Dress in gothic lolita fashion; read and write stories and poetry",
              funFact: "Helps her twin sister Nuit bake sweets; macabre things do not disturb her",
              description: "Nacht is a small girl with long, flowing light-blue hair and large, luminous blue eyes. She wears brown with blue accents. Her elaborate dresses, rose-adorned hats, lace, and bodice lacing evokes Gothic Lolita fashion. Nacht is quieter and more reserved, fascinated by Grimms’ fairy tales, poetry, Baroque music, the violin, and harpsichord. She speaks elegantly with a touch of romanticism, carrying a dark, dramatic air without being brooding.",
              themeSong: "弦楽少女は諦めを知らずに - 海茶 feat. 琴葉葵",
              songLink: "https://youtu.be/xwkcIRxCEig"
            }
          );
        }

        // Find and split Amy and Azure
        const amyAzureIndex = splitCharacters.findIndex(char => 
          char.shortName === 'Amy & Azure' || char.name === 'Amy & Azure'
        );
        if (amyAzureIndex !== -1) {
          const original = splitCharacters[amyAzureIndex];
          splitCharacters.splice(amyAzureIndex, 1,
            {
              ...original,
              shortName: 'Amy',
              name: 'Amy the Stage Performer',
              img: "extended/Amy.png",
              id: 165,
              parentId: 164,
              relatedIds: [166],
              moe: 10,
              mature: 3,
              birthday: "July 18",
              emotion: "joy",
              link: "",
              summary: "Cute little entertainer girl",
              interests: "Singing, dancing, little kids' shows, playing roles, jokes, riddles, being cute and friendly",
              purpose: "Be the cutest entertainer who appeals to her fans",
              funFact: "She's good with kids despite being a kid herself",
              description: "Amy is an adorable, innocent anime girl with pink hair and bright pink eyes. She wears a short white strapless dress, pink bowtie, thigh-high boots, and a gigantic tall top hat adorned with pink bows. Sweet, bubbly, playful, and childlike, she loves singing, dancing, and watching little kids' shows like Barney. Despite her youthful personality, she's a talented stage performer specializing in idol shows, with a natural gift for entertaining children and spreading happiness."
            },
            { 
              ...original,
              shortName: 'Azure',
              name: 'Azure the Stage Performer',
              img: "extended/Azure.png",
              id: 166,
              parentId: 164,
              relatedIds: [165],
              moe: 8,
              mature: 9,
              birthday: "July 31",
              color: "blue",
              emotion: "serious calm",
              link: "",
              summary: "Elegant little entertainer girl",
              interests: "Stage performances, dance music, arcade games, advanced techniques, playing the keyboard",
              purpose: "Be an elegant entertainer who focuses on technique",
              funFact: "Finds ballet, classical piano, and progressive metal fascinating for their techniques",
              description: "Azure is an elegant anime girl with light bright blue hair and striking blue eyes. She wears a short black strapless dress, blue bowtie, black elbow gloves, thigh-high boots, and a gigantic tall top hat adorned with blue bows. Quiet, serious, reserved, and remarkably mature for her age, she values discipline, sophistication, and precision. A talented idol and performer, she enjoys dance music, arcade games, ballet, classical piano, and progressive metal, striving to captivate audiences with elegance and artistry.",
              songLink: "https://youtu.be/vKbOMF0sbc0"
            }
          );
        }

        // Find and split Rosa and Lumi
        const rosaLumiIndex = splitCharacters.findIndex(char => 
          char.shortName === 'Rosa & Lumi' || char.name === 'Rosa & Lumi'
        );
        if (rosaLumiIndex !== -1) {
          const original = splitCharacters[rosaLumiIndex];
          splitCharacters.splice(rosaLumiIndex, 1,
            {
              ...original,
              shortName: 'Rosa',
              name: 'Rosa',
              img: "extended/Rosa.png",
              id: 175,
              parentId: 174,
              relatedIds: [176],
              link: "",
              summary: "Tiny magical construct embodying love",
              interests: "Love",
              purpose: "Promote love",
              description: "Rosa is a tiny, delicate magical construct, about 50–65 cm tall, created solely to be adorable. She has short golden-blonde hair, big blue eyes, and a pastel pink dress. She's sweet, playful, affectionate, and loves expressing love. She has a slender body and owns a comically oversized, ornate crown. Hers is gold and crimson."
            },
            { 
              ...original,
              shortName: 'Lumi',
              name: 'Lumi',
              img: "extended/Lumi.png",
              id: 176,
              parentId: 174,
              relatedIds: [175],
              color: "cyan",
              emotion: "shy",
              link: "",
              summary: "Tiny magical construct embodying innocence",
              interests: "Innocence",
              purpose: "Promote innocence",
              description: "Lumi is a tiny, delicate magical construct, about 50–65 cm tall, created solely to be adorable. She has short light-blue hair, big blue eyes, and a pastel blue dress. She's gentle, shy, innocent, and soft-spoken. She has a slender body and owns a comically oversized, ornate crown. Hers is silver and sapphire-blue."
            }
          );
        }
        
        return [splitCharacters];
      })
    );
  }

  getDuos(): Observable<DuoPair[]> {
    // In development, try to use the local API server
    if (this.isDevelopment) {
      return this.http.get<DuosData>(`${this.apiUrl}/duos`).pipe(
        catchError(() => this.http.get<DuosData>('assets/data/duos.json')),
        map(data => data.duos)
      );
    }
    
    // Fallback to static file for production
    return this.http.get<DuosData>('assets/data/duos.json').pipe(
      map(data => data.duos)
    );
  }

  addDuo(duo: DuoPair): Observable<DuoPair[]> {
    if (!this.isDevelopment) {
      throw new Error('Adding duos is only available in development mode (localhost)');
    }

    // POST to the local server which will update duos.json
    return this.http.post<{ message: string; duos: DuoPair[] }>(`${this.apiUrl}/duos`, duo).pipe(
      map(response => response.duos)
    );
  }

  getRelationships(): Observable<RelationshipPair[]> {
    if (this.isDevelopment) {
      return this.http.get<RelationshipsData>(`${this.apiUrl}/relationships`).pipe(
        map(data => data.relationships)
      );
    }

    return this.http.get<RelationshipsData>('assets/data/relationships.json').pipe(
      map(data => data.relationships)
    );
  }

  updateRelationship(relationship: RelationshipPair): Observable<RelationshipPair[]> {
    if (!this.isDevelopment) {
      throw new Error('Updating duo relationships is only available in development mode (localhost)');
    }

    return this.http.put<{ message: string; relationships: RelationshipPair[] }>(`${this.apiUrl}/relationships`, relationship).pipe(
      map(response => response.relationships)
    );
  }
}
