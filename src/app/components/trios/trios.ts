import { CharacterIcon } from '../../directives/character-icon';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CharacterModal } from '../character-modal/character-modal';
import { CharacterService, Character } from '../../services/character.service';
import { iconAssetPath, tallIconAssetPath } from '../../utils/character-assets';

interface Trio {
  id: number;
  name: string;
  description?: string;
  characters: Character[];
}

@Component({
  selector: 'app-trios',
  imports: [CharacterIcon, CommonModule, CharacterModal],
  templateUrl: './trios.html',
  styleUrl: './trios.scss'
})
export class Trios implements OnInit {
  trios: Trio[] = [];
  characters: Character[] = [];
  loading = true;
  selectedCharacter: Character | null = null;

  constructor(
    private characterService: CharacterService
  ) {}

  ngOnInit() {
    this.characterService.getCharactersSplitTwins().subscribe(chars => {
      this.characters = chars;
      this.initializeTrios();
      this.loading = false;
    });
  }

  private initializeTrios() {
    // Define trios with character short names
    const trioDefinitions = [
      {
        name: "Founding Moe Trio",
        description: "My first three moe characters",
        characterShortNames: ["Arianna", "Miki", "Byte-chan"]
      },
      {
        name: "Anime Little Sister Trio",
        description: "Moe characters who love their onii-chan",
        characterShortNames: ["Momo", "Mimi", "Maribelle"]
      },
      {
        name: "Loli Maid Trio",
        description: "Three adorable loli maids",
        characterShortNames: ["Momo", "Lulu", "Nene"]
      },
      {
        name: "Magical Girl Twintail Trio",
        description: "Three magical girls with twintails and matching outfits",
        characterShortNames: ["Ilya", "Sasha", "Misha"]
      },
      {
        name: "Celestia and Friends",
        description: "Celestia with her closest companions",
        characterShortNames: ["Celestia", "Alenka", "Beatrix"]
      },
      {
        name: "Runa and Her Offshoots",
        description: "Runa and characters based on previous Runa iterations",
        characterShortNames: ["Runa", "Martin", "Ryo"]
      },
      {
        name: "Azalea's Sisters",
        description: "Azalea and her sisters",
        characterShortNames: ["Iris", "Azalea", "Ellie"]
      },
      {
        name: "The Lewis Family",
        description: "Members of the Lewis family",
        characterShortNames: ["Nora", "Parker", "Rowan"]
      },
      {
        name: "The Troublemakers",
        description: "A group of friends who have cause trouble",
        characterShortNames: ["Karen", "Darrin", "Aaron"]
      },
      {
        name: "Shy Blonde Hat Girls",
        description: "Shy girls who have blonde hair and wear enormous hats",
        characterShortNames: ["Lily", "Colette", "Diana"]
      },
      {
        name: "Tiny Blonde Witch Trio",
        description: "Three tiny blonde witches",
        characterShortNames: ["Diana", "Maybelle", "Brenda"]
      },
      {
        name: "Loli Sundress Trio",
        description: "Three adorable girls with white sundresses and oversized hats",
        characterShortNames: ['Mimi', 'Maribelle', 'Maybelle']
      },
      {
        name: "Tiny Witch Trio",
        description: "Three witches who are very tiny and wear absolutely massive witch hats",
        characterShortNames: ['Miki', 'Anzu', 'Cassandra']
      },
      {
        name: "High-Tech Girls",
        description: "Girls who live in the present but engage with cutting-edge technology",
        characterShortNames: ["Arianna", "Klara", "Mirai"]
      },
      {
        name: "Traditional Ladies",
        description: "Elegant characters embodying traditional feminine grace",
        characterShortNames: ["Primelle", "Celestia", "Elizabeth"]
      },
      {
        name: "Mean Girls",
        description: "The edgiest moe characters and the trio that inspired this collection",
        characterShortNames: ["Darxi", "Neon Starlight", "Evil Arianna"]
      },
      {
        name: "Listless Girls",
        description: "Characters who appear listless",
        characterShortNames: ["Anzu", "Bored-chan", "Miji"]
      },
      {
        name: "Anime-obsessed B-Boys",
        description: "Characters whose names start with B and love cute anime girls",
        characterShortNames: ["Barry", "Ben", "Billy"]
      },
      {
        name: "Mysterious Trio",
        description: "Characters with unknown or mysterious backgrounds",
        characterShortNames: ["Reina", "Maddie", "Nita"]
      },
      {
        name: "-chan Trio",
        description: "Three characters with the '-chan' suffix in their names",
        characterShortNames: ["Byte-chan", "Hammer-chan", "Bored-chan"]
      },
      {
        name: "TG AR'd Trio",
        description: "Characters who were once men but got transformed into cute anime girls",
        characterShortNames: ["Makoto", "Reina", "Casey"]
      },
      {
        name: "Oversized Shirt Trio",
        description: "Characters who often wear oversized shirts",
        characterShortNames: ["Audry", "Bored-chan", "Casey"]
      },
      {
        name: "Fat Trio",
        description: "Characters who are fat",
        characterShortNames: ["The Indulgent", "Miji", "Darrin"]
      },
      {
        name: "Top Hat Thigh Boot Hammer Trio",
        description: "Three characters who wear top hats and thigh-high boots, as well as wield giant hammers",
        characterShortNames: ["Arianna", "Colette", "Bonnie"]
      },
      {
        name: "Dress-Up Trio",
        description: "Characters who are known for dressing up in other costmes",
        characterShortNames: ["Casey", "Azalea", "Maybelle"]
      },
      {
        name: "Electronic Music Enjoyers",
        description: "Characters who love electronic music and have their own chatbot",
        characterShortNames: ["Felix", "Jed", "B.X."]
      },
      {
        name: "Aggressive Music Fans",
        description: "Characters who enjoy aggressive music genres",
        characterShortNames: ["B.X.", "Adam", "Frank"]
      },
      {
        name: "Jed and Co.",
        description: "Jed and two Music Enjoyers who can be talked to in Jed's chatbot",
        characterShortNames: ["Jed", "Ethan", "Lola"]
      },
      {
        name: "Ladies of Music",
        description: "The three main ladies of the Music Enjoyers",
        characterShortNames: ["Akane", "Lola", "Danielle"]
      },
      {
        name: "Personality Type Discussers",
        description: "Characters who often discuss personality types and have distinct personalities themselves",
        characterShortNames: ["Mark", "Maddie", "Emerald"]
      },
      {
        name: "Byte's Former Companions",
        description: "Characters who used to accompany Byte-chan",
        characterShortNames: ["Ryker", "Mr. Go", "Primelle"]
      },
      {
        name: "Former Makotos",
        description: "Characters who used to be named Makoto before Makoto the Maid was created",
        characterShortNames: ["The Collapsed", "Connor", "Corey"]
      },
      {
        name: "Productivity Pushers",
        description: "Characters who encourage productivity",
        characterShortNames: ["Ryker", "Mark", "Eiko"]
      },
      {
        name: "Dramatic Trio",
        description: "Characters who are as dramatic as they come",
        characterShortNames: ["Katrina", "Bruce", "Mr. Stop"]
      },
      {
        name: "Failures",
        description: "The characters who embody failure",
        characterShortNames: ["Alex", "The Indulgent", "The Collapsed"]
      }
    ];

    this.trios = trioDefinitions.map((def, index) => ({
      id: index + 1,
      name: def.name,
      description: def.description,
      characters: def.characterShortNames
        .map(shortName => this.characters.find(c => c.shortName === shortName))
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
    this.selectedCharacter = character; // Trigger modal display
  }
}
