import { CharacterIcon } from '../../directives/character-icon';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CharacterModal } from '../character-modal/character-modal';
import { CharacterService, Character, DuoPair } from '../../services/character.service';
import { forkJoin } from 'rxjs';
import { iconAssetPath, tallIconAssetPath } from '../../utils/character-assets';

interface Duo {
  id: number;
  name: string;
  description?: string;
  characters: Character[];
}

@Component({
  selector: 'app-duos-2',
  imports: [CharacterIcon, CommonModule, CharacterModal],
  templateUrl: './duos-2.html',
  styleUrl: './duos-2.scss'
})
export class Duos2 implements OnInit {
  duos: Duo[] = [];
  characters: Character[] = [];
  duoPairs: DuoPair[] = [];
  loading = true;
  loadError = false;
  selectedCharacter: Character | null = null;

  constructor(
    private characterService: CharacterService
  ) {}

  ngOnInit() {
    forkJoin({
      characters: this.characterService.getCharactersSplitTwins(),
      duoPairs: this.characterService.getDuos()
    }).subscribe({ next: ({ characters, duoPairs }) => {
      this.characters = characters;
      this.duoPairs = duoPairs;
      this.initializeDuos();
      this.loading = false;
    }, error: () => {
      this.loading = false;
      this.loadError = true;
    }});
  }

  private initializeDuos() {
    // Define duos with character short names
    const duoDefinitions = [
      {
        name: "Music Enjoyers",
        description: "My first set of characters, all inspired by the type of music I listen to.",
        characterIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      },
      {
        name: this.findDuoName(13, 14),
        description: "Release Date: July 30, 2024",
        characterIds: [13, 14]
      },
      {
        name: this.findDuoName(15, 16),
        description: "Release Date: September 15, 2024",
        characterIds: [15, 16]
      },
      {
        name: this.findDuoName(17, 18),
        description: "Release Date: November 4, 2024",
        characterIds: [17, 18]
      },
      {
        name: this.findDuoName(20, 21),
        description: "Release Date: November 23, 2024",
        characterIds: [20, 21]
      },
      {
        name: this.findDuoName(19, 22),
        description: "Release Date: January 9, 2025",
        characterIds: [19, 22]
      },
      {
        name: this.findDuoName(24, 25),
        description: "Release Date: January 30, 2025",
        characterIds: [24, 25]
      },
      {
        name: this.findDuoName(26, 27),
        description: "Release Date: February 19, 2025",
        characterIds: [26, 27]
      },
      {
        name: this.findDuoName(28, 29),
        description: "Release Date: March 9, 2025",
        characterIds: [28, 29]
      },
      {
        name: this.findDuoName(23, 31),
        description: "Release Date: March 15, 2025",
        characterIds: [23, 31]
      },
      {
        name: this.findDuoName(30, 35),
        description: "Release Date: May 7, 2025",
        characterIds: [30, 35]
      },
      {
        name: this.findDuoName(32, 34),
        description: "Release Date: May 12, 2025",
        characterIds: [32, 34]
      },
      {
        name: this.findDuoName(37, 38),
        description: "Release Date: June 24, 2025",
        characterIds: [37, 38]
      },
      {
        name: "Celestia Expansion Pack",
        description: "Release Date: June 24, 2025",
        characterIds: [39, 40]
      },
      {
        name: "Primelle Expansion Pack",
        description: "Release Date: June 27, 2025",
        characterIds: [41, 42]
      },
      {
        "name": this.findDuoName(44, 45),
        "description": "Release Date: July 10, 2025",
        "characterIds": [44, 45]
      },
      {
        "name": this.findDuoName(46, 47),
        "description": "Release Date: July 27, 2025",
        "characterIds": [46, 47]
      },
      {
        "name": this.findDuoName(48, 49),
        "description": "Release Date: August 7, 2025",
        "characterIds": [48, 49]
      },
      {
        "name": "Riri & Ruru",
        "description": "Release Date: August 23, 2025",
        "characterIds": [52, 53]
      },
      {
        "name": this.findDuoName(56, 57),
        "description": "Release Date: September 17, 2025",
        "characterIds": [56, 57]
      },
      {
        "name": this.findDuoName(60, 59),
        "description": "Release Date: September 25, 2025",
        "characterIds": [60, 59]
      },
      {
        "name": this.findDuoName(58, 64),
        "description": "Release Date: September 28, 2025",
        "characterIds": [58, 64]
      },
      {
        "name": this.findDuoName(65, 66),
        "description": "Release Date: October 28, 2025",
        "characterIds": [65, 66]
      },
      {
        "name": this.findDuoName(67, 68),
        "description": "Release Date: November 2, 2025",
        "characterIds": [67, 68]
      },
      {
        "name": this.findDuoName(55, 69),
        "description": "Release Date: November 5, 2025",
        "characterIds": [55, 69]
      },
      {
        "name": this.findDuoName(71, 72),
        "description": "Release Date: November 19, 2025",
        "characterIds": [71, 72]
      },
      {
        "name": "B.X. Expansion Pack",
        "description": "Release Date: December 3, 2025",
        "characterIds": [62, 63]
      },
      {
        "name": "Maids Expansion Pack",
        "description": "Release Date: December 10, 2025",
        "characterIds": [74, 75]
      },
      {
        "name": this.findDuoName(54, 76),
        "description": "Release Date: December 14, 2025",
        "characterIds": [54, 76]
      },
      {
        "name": this.findDuoName(77, 78),
        "description": "Release Date: December 28, 2025",
        "characterIds": [77, 78]
      },
      {
        "name": "Magical Girl Expansion Pack",
        "description": "Release Date: January 1, 2026",
        "characterIds": [79, 80]
      },
      {
        "name": this.findDuoName(81, 82),
        "description": "Release Date: January 1, 2026",
        "characterIds": [81, 82]
      },
      {
        "name": this.findDuoName(83, 84),
        "description": "Release Date: January 4, 2026",
        "characterIds": [83, 84]
      },
      {
        "name": this.findDuoName(73, 85),
        "description": "Release Date: January 8, 2026",
        "characterIds": [73, 85]
      },
      {
        "name": this.findDuoName(86, 88),
        "description": "Release Date: January 16, 2026",
        "characterIds": [86, 88]
      },
      {
        "name": this.findDuoName(89, 90),
        "description": "Release Date: February 9, 2026",
        "characterIds": [89, 90]
      },
      {
        "name": this.findDuoName(87, 91),
        "description": "Release Date: February 14, 2026",
        "characterIds": [87, 91]
      },
      {
        "name": this.findDuoName(94, 95),
        "description": "Release Date: March 9, 2026",
        "characterIds": [94, 95]
      },
      {
        "name": "Hana & Koko",
        "description": "Release Date: March 10, 2026",
        "characterIds": [97, 98]
      },
      {
        "name": "Griffin Family Expansion Pack",
        "description": "Release Date: March 15, 2026",
        "characterIds": [100, 101]
      },
      {
        "name": "Catgirl Expansion Pack",
        "description": "Release Date: March 26, 2026",
        "characterIds": [93, 102]
      },
      {
        "name": this.findDuoName(99, 104),
        "description": "Release Date: March 30, 2026",
        "characterIds": [99, 104]
      },
      {
        "name": this.findDuoName(103, 105),
        "description": "Release Date: April 4, 2026",
        "characterIds": [103, 105]
      },
      {
        "name": this.findDuoName(106, 107),
        "description": "Release Date: April 14, 2026",
        "characterIds": [106, 107]
      },
      {
        "name": this.findDuoName(110, 109),
        "description": "Release Date: April 20, 2026",
        "characterIds": [110, 109]
      },
      {
        "name": this.findDuoName(92, 113),
        "description": "Release Date: May 11, 2026",
        "characterIds": [92, 113]
      },
      {
        "name": this.findDuoName(108, 114),
        "description": "Release Date: May 15, 2026",
        "characterIds": [108, 114]
      },
      {
        "name": "Color Personality Pack 1",
        "description": "Release Date: May 19, 2026",
        "characterIds": [115, 116]
      },
      {
        "name": "Color Personality Pack 2",
        "description": "Release Date: May 19, 2026",
        "characterIds": [117, 118]
      },
      {
        "name": "Color Personality Pack 3",
        "description": "Release Date: May 19, 2026",
        "characterIds": [119, 120]
      },
      {
        "name": this.findDuoName(123, 124),
        "description": "Release Date: May 28, 2026",
        "characterIds": [123, 124]
      },
      {
        "name": this.findDuoName(122, 125),
        "description": "Release Date: May 29, 2026",
        "characterIds": [122, 125]
      },
      {
        "name": this.findDuoName(121, 127),
        "description": "Release Date: June 5, 2026",
        "characterIds": [121, 127]
      },
      {
        "name": this.findDuoName(129, 130),
        "description": "Release Date: June 10, 2026",
        "characterIds": [129, 130]
      },
      {
        "name": this.findDuoName(131, 132),
        "description": "Release Date: June 13, 2026",
        "characterIds": [131, 132]
      },
      {
        "name": this.findDuoName(133, 134),
        "description": "Release Date: June 22, 2026",
        "characterIds": [133, 134]
      },
      {
        "name": this.findDuoName(135, 136),
        "description": "Release Date: June 27, 2026",
        "characterIds": [135, 136]
      },
      {
        "name": this.findDuoName(137, 138),
        "description": "Release Date: July 9, 2026",
        "characterIds": [137, 138]
      },
      {
        "name": this.findDuoName(139, 140),
        "description": "Release Date: July 25, 2026",
        "characterIds": [139, 140]
      },
      {
        "name": "Martin's Expansion Pack",
        "description": "Release Date: August 3, 2026",
        "characterIds": [141, 142]
      },
      {
        "name": this.findDuoName(145, 146),
        "description": "Release Date: August 19, 2026",
        "characterIds": [145, 146]
      },
      {
        "name": this.findDuoName(147, 148),
        "description": "Release Date: August 29, 2026",
        "characterIds": [147, 148]
      },
      {
        "name": this.findDuoName(149, 150),
        "description": "Release Date: September 4, 2026",
        "characterIds": [149, 150]
      },
      {
        "name": this.findDuoName(151, 152),
        "description": "Release Date: September 7, 2026",
        "characterIds": [151, 152]
      },
      {
        "name": this.findDuoName(153, 154),
        "description": "Release Date: September 24, 2026",
        "characterIds": [153, 154]
      },
      {
        "name": this.findDuoName(128, 155),
        "description": "Release Date: September 25, 2026",
        "characterIds": [128, 155]
      },
      {
        "name": this.findDuoName(157, 143),
        "description": "Release Date: October 3, 2026",
        "characterIds": [157, 143]
      },
      {
        "name": "Sachi's Maids",
        "description": "Release Date: October 5, 2026",
        "characterIds": [158, 159]
      },
      {
        "name": this.findDuoName(161, 162),
        "description": "Release Date: October 18, 2026",
        "characterIds": [161, 162]
      },
      {
        "name": this.findDuoName(160, 163),
        "description": "Release Date: October 19, 2026",
        "characterIds": [160, 163]
      },
      {
        "name": this.findDuoName(165, 166),
        "description": "Release Date: October 23, 2026",
        "characterIds": [165, 166]
      },
      {
        "name": this.findDuoName(156, 168),
        "description": "Release Date: October 28, 2026",
        "characterIds": [156, 168]
      },
      {
        "name": this.findDuoName(169, 170),
        "description": "Release Date: November 1, 2026",
        "characterIds": [169, 170]
      },
      {
        "name": this.findDuoName(167, 171),
        "description": "Release Date: November 2, 2026",
        "characterIds": [167, 171]
      },
      {
        "name": this.findDuoName(172, 173),
        "description": "Release Date: November 15, 2026",
        "characterIds": [172, 173]
      },
      {
        "name": this.findDuoName(175, 176),
        "description": "Release Date: November 16, 2026",
        "characterIds": [175, 176]
      },
      {
        "name": this.findDuoName(177, 178),
        "description": "Release Date: November 30, 2026",
        "characterIds": [177, 178]
      },
      {
        "name": this.findDuoName(179, 180),
        "description": "Release Date: December 20, 2026",
        "characterIds": [179, 180]
      }
    ];

    this.duos = duoDefinitions.map((def, index) => ({
      id: index + 1,
      name: def.name,
      description: def.description,
      characters: def.characterIds
        .map(id => this.characters.find(c => c.id === id))
        .filter(c => c !== undefined) as Character[]
    }));
  }

  assetPath(path: string): string {
    return tallIconAssetPath(path);
  }

  fallbackAssetPath(path: string): string {
    return iconAssetPath(path);
  }

  onCharacterClick(character: Character) {
    this.selectedCharacter = character;
  }

  findDuoName(id1: number, id2: number): string {
    // Sort IDs to ensure consistent lookup
    const [sortedId1, sortedId2] = [id1, id2].sort((a, b) => a - b);
    
    // Look for duo in duoPairs loaded from duos.json
    const duoPair = this.duoPairs.find(duo => 
      duo.id1 === sortedId1 && duo.id2 === sortedId2
    );
    
    if (duoPair) {
      // Use altName if the IDs were provided in reverse order
      return (id1 > id2 && duoPair.altName) ? duoPair.altName : duoPair.name;
    }
    
    // Fallback to default format if not found
    const char1 = this.characters.find(c => c.id === id1);
    const char2 = this.characters.find(c => c.id === id2);
    if (char1 && char2) {
      return `${char1.shortName} & ${char2.shortName}`;
    }
    return 'Unknown Duo';
  }
}
