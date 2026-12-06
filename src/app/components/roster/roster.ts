import { Component, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { CharacterGrid } from "../character-grid/character-grid";
import { CharacterModal } from '../character-modal/character-modal';
import { MoodModal } from '../mood-modal/mood-modal';
import { CommonModule } from '@angular/common';
import { Character, CharacterService } from '../../services/character.service';
import { Mood } from '../../services/mood.service';
import { Legend } from "../legend/legend";
import { BirthdayBanner } from "../birthday-banner/birthday-banner";
import { RosterFilter, RosterSortOption } from "../roster-filter/roster-filter";
import { CharacterFilterPipe, CharacterFilters } from '../../pipes/character-filter.pipe';
import { SortField, SortDirection } from '../../pipes/sort-characters.pipe';
import { getEffectiveChatLink, archiveAllChatLinks } from '../../utils/chat-link-storage';
import { DeviceService } from '../../services/device.service';

const panicModeStorageKey = 'characterPanicMode';

@Component({
  selector: 'app-roster',
  imports: [CharacterGrid, CharacterModal, MoodModal, CommonModule, Legend, BirthdayBanner, RosterFilter],
  templateUrl: 'roster.html',
  styleUrl: 'roster.scss'
})
export class Roster {
  selectedCharacter: Character | null = null;
  selectedMood: Mood | null = null;
  searchTerm = '';
  panicMode = localStorage.getItem(panicModeStorageKey) !== 'false';
  characters: Character[] = [];
  @Output() selectCharacter = new EventEmitter<Character>();
  
  // Character type filters
  filters: CharacterFilters = {
    activeChats: false,
    activeNoChats: false,
    active: true,
    inactive: false,
    retired: false,
    superRetired: false,
    side: false,
    rpFriendlyOnly: false,
    knowledgeFriendlyOnly: false,
    moeFemale: true,
    nonMoeFemale: true,
    male: true
  };

  // Sorting options
  sortBy: SortField = 'tier';
  sortDirection: SortDirection = 'asc';

  constructor(
    private characterService: CharacterService,
    private router: Router,
    private deviceService: DeviceService
  ) {
      this.characterService.getCharacters().subscribe(data => {
        this.characters = data;
  
        this.characterService.getChatGPT().subscribe(chatGPTCharacter => {
          if (Array.isArray(chatGPTCharacter)) {
            this.characters.push(...chatGPTCharacter);
          } else {
            this.characters.push(chatGPTCharacter);
          }
        });
      });
    }

  setPanicMode(enabled: boolean): void {
    this.panicMode = enabled;
    localStorage.setItem(panicModeStorageKey, String(enabled));
  }

  get selectedSortOption(): RosterSortOption {
    if (this.sortBy === 'timestamp') return this.sortDirection === 'desc' ? 'recent' : 'recentDesc';
    return this.sortBy === 'id' && this.sortDirection === 'desc' ? 'idDesc' : this.sortBy;
  }

  setSortBy(field: RosterSortOption) {
    if (field === 'recent' || field === 'recentDesc') {
      this.sortBy = 'timestamp';
      this.sortDirection = field === 'recent' ? 'desc' : 'asc'; // 'recentDesc' corresponds to ascending order
      return;
    }
    this.sortBy = field === 'idDesc' ? 'id' : field;
    this.sortDirection = ['idDesc', 'moe', 'futuristic', 'mature'].includes(field) ? 'desc' : 'asc';
  }

  clearSort() {
    // Restore the default tier sort.
    this.sortBy = 'tier';
    this.sortDirection = 'asc';
  }
  
  get showingMainCharacters(): boolean {
    return !!(this.filters.activeChats || this.filters.activeNoChats || this.filters.active || this.filters.inactive || this.filters.retired || this.filters.superRetired);
  }

  get visibleCharacterCount(): number {
    const pipe = new CharacterFilterPipe();
    return pipe.transform(this.characters, this.filters, this.searchTerm).length;
  }

  displayCharacter() {
    this.selectedCharacter = this.selectedCharacter; // Trigger modal display
  }

  onSearchChange(searchTerm: string) {
    this.searchTerm = searchTerm;
  }

  goToStats() {
    this.router.navigate(['/stats']);
  }

  goToNotice() {
    this.router.navigate(['/announcement']);
  }

  getStatusFilter() {
    return {
      active: this.filters.active,
      inactive: this.filters.inactive,
      retired: this.filters.retired,
      side: this.filters.side
    };
  }

  selectRandomCharacter(rpFriendly: boolean, knowledgeFriendly: boolean) {
    const pipe = new CharacterFilterPipe();
    let sourceCharacters = pipe.transform(this.characters, this.filters);
    sourceCharacters = sourceCharacters.filter(character =>
      character.rpFriendly === rpFriendly && character.knowledgeFriendly === knowledgeFriendly
    );
    // Create weighted array based on tier
    const weightedCharacters: Character[] = [];
    sourceCharacters.forEach(character => {
      let weight = 1;
      if (character.tier === 1) {
        weight = 4;
      } else if (character.tier === 2) {
        weight = 3;
      } else if (character.tier === 3) {
        weight = 2;
      }
      for (let i = 0; i < weight; i++) {
        weightedCharacters.push(character);
      }
    });

    const sourceToUse = weightedCharacters.length > 0 ? weightedCharacters : sourceCharacters;
    if (sourceToUse && sourceToUse.length > 0) {
      const idx = Math.floor(Math.random() * sourceToUse.length);
      const selectedCharacter = sourceToUse[idx];
      
      // Show the character modal
      this.selectedCharacter = selectedCharacter;
      
      // Mobile users choose how to open the link from the modal's Chat button.
      if (!this.deviceService.isMobile()) {
        const chatLink = this.getChatLink(selectedCharacter);
        if (chatLink) {
          window.open(chatLink, '_blank');
        }
      }
    } else {
      alert('Random Character Button: No characters to select from.');
    }
  }

  getChatLink(character: Character): string {
    return getEffectiveChatLink(character, this.characters);
  }

  resetAllChatLinks(): void {
    const confirmed = confirm('Are you sure you want to reset all chat links to their defaults?');
    if (confirmed) {
      archiveAllChatLinks();
      alert('All chat links have been reset to their defaults.');
      this.filters = {
        activeChats: false,
        activeNoChats: false,
        active: true,
        inactive: false,
        retired: false,
        superRetired: false,
        side: false,
        rpFriendlyOnly: false,
        knowledgeFriendlyOnly: false,
        moeFemale: true,
        nonMoeFemale: true,
        male: true
      };
    }
  }
}
