import { useTallIconAssetPath } from '../../utils/character-assets';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { asRetiredHonorarySide, Character, CharacterService } from '../../services/character.service';
import { DeviceService } from '../../services/device.service';
import { CommonModule } from '@angular/common';
import {
  archiveChatLink,
  getArchivedChatLink,
  getEffectiveChatLink,
  getStoredChatLink,
  restoreChatLink as restoreStoredChatLink,
  saveChatLink
} from '../../utils/chat-link-storage';
import { MOE_THRESHOLD } from '../../config/character-thresholds';
import { forkJoin } from 'rxjs';

type ChatFlavor = {
  label: 'Very Sweet' | 'Sweet' | 'Semi-Sweet' | 'Plain' | 'Semi-Bitter' | 'Bitter' | 'Very Bitter';
  className: string;
  rank: number;
  total: number;
  poolDescription: string;
};

const FALLBACK_CHARACTER: Character = {
  name: "",
  img: "",
  shortName: "",
  id: 0,
  generation: 0,
  status: "",
  tier: 1,
  color: "",
  musicEnjoyer: false,
  moe: 1,
  futuristic: 1,
  mature: 1,
  emotion: "",
  pronouns: "",
  link: "",
  summary: "",
  interests: "",
  peeves: "",
  purpose: "",
  funFact: "",
  description: "",
  retirementReason: "",
  inactiveReason: "",
  alternatives: "",
  birthday: "",
  creationDate: ""
};

@Component({
  selector: 'app-character-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './character-modal.html',
  styleUrl: './character-modal.scss'
})
export class CharacterModal {
  @Input() showCharacterIds = false;
  readonly moeThreshold = MOE_THRESHOLD;
  private modalCharacter: Character = FALLBACK_CHARACTER;

  @Input()
  set character(character: Character) {
    this.modalCharacter = asRetiredHonorarySide(character);
  }

  get character(): Character {
    return this.modalCharacter;
  }
  @Output() close = new EventEmitter<void>();
  @Output() chatUpdated = new EventEmitter<void>();

  chatLink: string = '';
  lastChatDate = 'N/A';
  lastChatDateTitle = 'N/A';
  chatFlavor: ChatFlavor | null = null;
  parentTransition: 'idle' | 'leaving' | 'entering' = 'idle';
  loadingParent = false;
  parentName = '';
  relatedCharacters: Character[] = [];
  alternativeCharacters: { name: string; character?: Character }[] = [];
  private parentCharacter: Character | null = null;

  get statsCharacter(): Character {
    return this.character.parentId != null && this.parentCharacter
      ? this.parentCharacter
      : this.character;
  }
  private pendingParent: Character | null = null;

  constructor(private deviceService: DeviceService, private characterService: CharacterService) {}

  loadChatLink() {
    this.chatLink = this.chatOwnerReady ? getEffectiveChatLink(this.statsCharacter) : '';
  }

  private get chatOwnerReady(): boolean {
    return this.character.parentId == null || this.parentCharacter?.id === this.character.parentId;
  }

  updateChatLink() {
    if (!this.chatOwnerReady) return;
    const oldLink = this.chatLink; // Store the current link before updating
    const newLink = prompt('Enter new chat link:', this.chatLink);
    if (newLink) {
      const link = newLink.trim();
      if (link === getStoredChatLink(this.statsCharacter)) return;
      // Validate and format the chat link
      if (!this.isValidChatLink(link)) {
        alert('Invalid chat link format. Please enter a valid URL starting with https://');
        return;
      }
      this.chatLink = link;
      saveChatLink(this.statsCharacter, this.chatLink, true);
      
      // Update timestamp when chat link is changed (not reset to default)
      if (this.chatLink !== this.statsCharacter.link) {
        const timestampKey = this.getChatLinkTimestampKey();
        const now = new Date().toISOString();
        localStorage.setItem(timestampKey, now);
        
        // Increment counter only if it's a new, different, valid link
        if (this.chatLink !== oldLink) {
          this.incrementChatLinkCounter();
          this.addChatToHistory();
        }
      }
      
      this.chatUpdated.emit();
      alert('Chat link updated!');
    } else if (newLink === '') {
      // If the user clears the input, reset to default link
      this.chatLink = this.statsCharacter.link;
      archiveChatLink(this.statsCharacter);
      // Don't update timestamp when resetting to default
      this.chatUpdated.emit();
      alert('Chat link reset to default.');
    }
  }

  resetChatLink() {
    if (!this.chatOwnerReady) return;
    const confirmed = confirm('Are you sure you want to reset this chat link to the default?');
    if (confirmed) {
      this.chatLink = this.statsCharacter.link;
      archiveChatLink(this.statsCharacter);
      this.chatUpdated.emit();
      alert('Chat link reset to default.');
    }
  }

  restoreChatLink() {
    if (!this.chatOwnerReady) return;
    if (restoreStoredChatLink(this.statsCharacter)) {
      this.loadChatLink();
      this.chatUpdated.emit();
      alert('Chat link restored.');
    }
  }

  hasActiveChatLink(): boolean {
    return this.chatOwnerReady && getStoredChatLink(this.statsCharacter) !== null;
  }

  hasArchivedLink(): boolean {
    return this.chatOwnerReady && getArchivedChatLink(this.statsCharacter) !== null;
  }
  
  isValidChatLink(newLink: string): boolean {
    const chatGPTPattern = /^https:\/\/chatgpt\.com\/(g\/[a-zA-Z0-9\-]+\/)?c\/[a-f0-9\-]+(?:\?.*)?$/;
    return chatGPTPattern.test(newLink.trim());
  }

  getChatLinkKey(): string {
    // Use character id for uniqueness
    return 'chatLink_' + (this.statsCharacter.id ?? 'unknown');
  }

  getChatLinkTimestampKey(): string {
    // Use character id for uniqueness
    return 'chatLinkTimestamp_' + (this.statsCharacter.id ?? 'unknown');
  }

  getChatLinkCounterKey(): string {
    // Use character id for uniqueness
    return 'chatLinkCounter_' + (this.statsCharacter.id ?? 'unknown');
  }

  getChatLinkHistoryKey(): string {
    // Use character id for uniqueness
    return 'chatLinkHistory_' + (this.statsCharacter.id ?? 'unknown');
  }

  getChatLinkHistory(character: Character = this.statsCharacter): string[] {
    const key = 'chatLinkHistory_' + character.id;
    const history = localStorage.getItem(key);
    if (!history) return [];
    try {
      const parsed: unknown = JSON.parse(history);
      return Array.isArray(parsed)
        ? parsed.filter((timestamp): timestamp is string => typeof timestamp === 'string')
        : [];
    } catch {
      return [];
    }
  }

  loadLastChatDate(): void {
    const timestamp = this.getChatLinkTimestamp();
    const latestTimestamp = timestamp ? new Date(timestamp) : null;
    const validTimestamp = latestTimestamp && !Number.isNaN(latestTimestamp.getTime())
      ? latestTimestamp
      : null;

    this.lastChatDate = validTimestamp ? this.formatRelativeDate(validTimestamp) : 'N/A';
    this.lastChatDateTitle = validTimestamp
      ? new Intl.DateTimeFormat(undefined, {
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        }).format(validTimestamp)
      : 'N/A';
  }

  loadChatFlavor(): void {
    forkJoin({
      characters: this.characterService.getCharacters(),
      chatGPT: this.characterService.getChatGPT()
    }).subscribe(({ characters, chatGPT }) => {
      const pool = this.getChatFlavorPool([...characters, ...chatGPT]);
      const staleCharacters = pool.characters
        .map(character => ({
          character,
          timestamp: this.getStoredTimestamp(character)
        }))
        .filter(item => !item.timestamp || !this.isTimestampWithinDays(item.timestamp, 7))
        .sort((a, b) => {
          if (!a.timestamp && !b.timestamp) return a.character.id - b.character.id;
          if (!a.timestamp) return 1;
          if (!b.timestamp) return -1;
          return b.timestamp.getTime() - a.timestamp.getTime();
        });

      const index = staleCharacters.findIndex(item => item.character.id === this.statsCharacter.id);
      this.chatFlavor = index === -1
        ? null
        : this.createChatFlavor(index + 1, staleCharacters.length, pool.description);
    });
  }

  private getChatFlavorPool(characters: Character[]): {
    characters: Character[];
    description: string;
  } {
    characters = characters.filter(character => character.id !== 0);
    if (this.statsCharacter.status === 'inactive') {
      return {
        characters: characters.filter(character => character.status === 'inactive'),
        description: 'inactive characters not chatted with in the last 7 days'
      };
    }

    if (this.statsCharacter.status === 'retired') {
      const retiredTiers = this.characterService.getAllowedTiersForStatus('retired');
      const highestRetiredTier = Math.max(...retiredTiers);
      const lowestRetiredTier = Math.min(...retiredTiers);
      return {
        characters: characters.filter(character =>
          character.status === 'retired' && character.tier !== highestRetiredTier
        ),
        description: `retired tier ${lowestRetiredTier}–${highestRetiredTier - 1} characters not chatted with in the last 7 days`
      };
    }

    if (this.statsCharacter.status === 'active') {
      return {
        characters: characters.filter(character => character.status === 'active'),
        description: 'active characters not chatted with in the last 7 days'
      };
    }

    return { characters: [], description: 'characters not chatted with in the last 7 days' };
  }

  private getStoredTimestamp(character: Character): Date | null {
    const value = localStorage.getItem('chatLinkTimestamp_' + (character.id ?? 'unknown'));
    if (!value) return null;

    const timestamp = new Date(value);
    return Number.isNaN(timestamp.getTime()) ? null : timestamp;
  }

  private isTimestampWithinDays(timestamp: Date, days: number): boolean {
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - days);
    return timestamp >= cutoff && timestamp <= now;
  }

  private createChatFlavor(rank: number, total: number, poolDescription: string): ChatFlavor {
    let label: ChatFlavor['label'];

    const smallPoolLabels: Partial<Record<number, ChatFlavor['label'][]>> = {
      1: ['Bitter'],
      2: ['Sweet', 'Bitter'],
      3: ['Sweet', 'Plain', 'Bitter'],
      4: ['Very Sweet', 'Sweet', 'Bitter', 'Very Bitter'],
      5: ['Very Sweet', 'Sweet', 'Plain', 'Bitter', 'Very Bitter'],
      6: ['Very Sweet', 'Sweet', 'Semi-Sweet', 'Semi-Bitter', 'Bitter', 'Very Bitter']
    };
    const smallPoolLabel = smallPoolLabels[total]?.[rank - 1];

    if (smallPoolLabel) label = smallPoolLabel;
    else if (rank === 1) label = 'Very Sweet';
    else if (rank === total) label = 'Very Bitter';
    else {
      const sweetBoundary = Math.ceil(total / 3);
      const bitterBoundary = Math.ceil(total * 2 / 3);

      if (rank < sweetBoundary) label = 'Sweet';
      else if (rank === sweetBoundary) label = 'Semi-Sweet';
      else if (rank < bitterBoundary) label = 'Plain';
      else if (rank === bitterBoundary) label = 'Semi-Bitter';
      else label = 'Bitter';
    }

    return {
      label,
      className: label.toLowerCase().replaceAll(' ', '-'),
      rank,
      total,
      poolDescription
    };
  }

  private formatRelativeDate(date: Date): string {
    const now = new Date();
    const dayMilliseconds = 24 * 60 * 60 * 1000;
    const dayNumber = (value: Date) =>
      Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / dayMilliseconds;
    const daysAgo = Math.max(0, dayNumber(now) - dayNumber(date));

    if (daysAgo < 30) {
      const formatted = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
        .format(-daysAgo, 'day');
      return formatted.charAt(0).toUpperCase() + formatted.slice(1);
    }

    return new Intl.DateTimeFormat(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  }

  addChatToHistory(): void {
    const key = this.getChatLinkHistoryKey();
    const history = this.getChatLinkHistory();
    const now = new Date().toISOString();
    history.push(now);
    localStorage.setItem(key, JSON.stringify(history));
    this.loadLastChatDate();
  }

  getWeeklyChatCount(isNumber: true): number;
  getWeeklyChatCount(isNumber: false): string;
  getWeeklyChatCount(isNumber: boolean): string | number {
    const history = this.getChatLinkHistory();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    if (!isNumber) {
      const dayMilliseconds = 24 * 60 * 60 * 1000;
      const dayNumber = (value: Date) =>
        Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / dayMilliseconds;
      const todayNumber = dayNumber(new Date());
      const dailyChatCounts = Array<number>(8).fill(0);

      for (const timestamp of history) {
        const date = new Date(timestamp);
        if (Number.isNaN(date.getTime()) || date < sevenDaysAgo) continue;

        const daysAgo = todayNumber - dayNumber(date);
        if (daysAgo >= 0 && daysAgo < 8) {
          dailyChatCounts[7 - daysAgo]++;
        }
      }

      return dailyChatCounts
        .map(count => count > 0 ? `${count}️⃣` : '⬜')
        .join('');
    }

    return history.filter(timestamp => {
      const date = new Date(timestamp);
      return !Number.isNaN(date.getTime()) && date >= sevenDaysAgo;
    }).length;
  }

  isLastChatWithinDays(days: number): boolean {
    if (!Number.isFinite(days) || days < 0) return false;

    const timestamp = this.getChatLinkTimestamp();
    if (!timestamp) return false;

    const latestTimestamp = new Date(timestamp);
    if (Number.isNaN(latestTimestamp.getTime())) return false;

    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - days);

    return latestTimestamp >= cutoff && latestTimestamp <= now;
  }

  getChatLinkCounter(character: Character = this.statsCharacter): number {
    const key = 'chatLinkCounter_' + character.id;
    const counter = localStorage.getItem(key);
    return counter ? parseInt(counter, 10) : 0;
  }

  incrementChatLinkCounter(): void {
    const key = this.getChatLinkCounterKey();
    const currentCount = this.getChatLinkCounter();
    localStorage.setItem(key, (currentCount + 1).toString());
  }

  getChatLinkTimestamp(): string | null {
    const key = 'chatLinkTimestamp_' + this.statsCharacter.id;
    return localStorage.getItem(key);
  }

  scheduleDailyCleanup() {
    // Check if cleanup has already run today
    const lastCleanup = localStorage.getItem('chatLinkCleanup');
    const now = new Date();
    const today5am = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 5, 0, 0, 0);
    if (now > today5am && (!lastCleanup || new Date(lastCleanup) < today5am)) {
      this.cleanupChatLinks();
      localStorage.setItem('chatLinkCleanup', now.toISOString());
    }
    // Set timer for next 5:00 AM
    let next5am = new Date(today5am.getTime());
    if (now > today5am) {
      next5am.setDate(next5am.getDate() + 1);
    }
    const msUntilNext5am = next5am.getTime() - now.getTime();
    setTimeout(() => {
      this.cleanupChatLinks();
      localStorage.setItem('chatLinkCleanup', new Date().toISOString());
      this.scheduleDailyCleanup();
    }, msUntilNext5am);
  }

  cleanupChatLinks() {
    // Remove all chatLink_* keys but preserve chatLinkTimestamp_* keys
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('chatLink_') && !key.startsWith('chatLinkTimestamp_')) {
        localStorage.removeItem(key);
      }
    });
  }

  ngOnInit() {
    document.addEventListener('mousedown', this.handleClickOutside);
    this.loadChatLink();
    if (!this.isMobile()) this.loadLastChatDate();
    if (!this.isMobile()) this.loadChatFlavor();
    // Daily cleanup removed - chat links are now only reset manually
  }

  ngOnDestroy() {
    document.removeEventListener('mousedown', this.handleClickOutside);
  }

  handleClickOutside = (event: MouseEvent) => {
    const modal = document.getElementById('characterModal');
    if (modal && !modal.contains(event.target as Node)) {
      this.close.emit();
    }
  };

  get displayedCharacter(): Character {
    return this.character ?? FALLBACK_CHARACTER;
  }

  assetPath(path: string) {
    if (!path) return '';
    // Expecting formats like "main/xyz" or "extended/xyz"
    const fullbodyPath = useTallIconAssetPath(path);

    if (this.assetExists(fullbodyPath)) {
      return fullbodyPath;
    }

    return `assets/Icons/${path}`;
  }

  useFullbody(): boolean {
    if (!this.character.img) return false;
    const fullbodyPath = useTallIconAssetPath(this.character.img);
    return this.assetExists(fullbodyPath);
  }

  private assetExists(path: string): boolean {
    try {
      const request = new XMLHttpRequest();
      request.open('HEAD', path, false);
      request.send();
      return request.status >= 200 && request.status < 400;
    } catch {
      return false;
    }
  }

  isMobile(): boolean {
    return this.deviceService.isMobile();
  }

  hasLink(): boolean {
    return this.chatOwnerReady && !!this.statsCharacter.link;
  }

  ngOnChanges(): void {
    this.loadParentName();
    this.loadRelatedCharacters();
    this.loadChatLink();
  }

  private loadRelatedCharacters(): void {
    const characterId = this.character.id;
    this.relatedCharacters = [];
    this.alternativeCharacters = (this.character.alternatives ?? '')
      .split(',')
      .map(name => ({ name: name.trim() }))
      .filter(alternative => alternative.name.length > 0);
    forkJoin({
      characters: this.characterService.getCharacters(),
      splitCharacters: this.characterService.getCharactersSplitTwins()
    }).subscribe(({ characters, splitCharacters }) => {
      if (this.character.id !== characterId) return;
      const sideCharacters = characters.filter(character => character.parentId === characterId);
      const rosterIds = new Set(characters.map(character => character.id));
      const individualCharacters = splitCharacters.filter(character =>
        character.parentId === characterId && !rosterIds.has(character.id)
      );
      const availableCharacters = new Map(
        [...splitCharacters, ...characters].map(character => [character.id, character])
      );
      const charactersByName = new Map<string, Character>();
      for (const character of availableCharacters.values()) {
        charactersByName.set(character.name.trim().toLowerCase(), character);
        charactersByName.set(character.shortName.trim().toLowerCase(), character);
      }
      this.alternativeCharacters = this.alternativeCharacters.map(alternative => ({
        ...alternative,
        character: charactersByName.get(alternative.name.toLowerCase())
      }));
      const relatedIds = new Set([
        this.character.parentId,
        ...sideCharacters.map(character => character.id),
        ...individualCharacters.map(character => character.id),
        ...(this.character.relatedIds ?? [])
      ]);
      this.relatedCharacters = [...relatedIds]
        .filter(id => id != null && id !== characterId)
        .map(id => availableCharacters.get(id!))
        .filter((character): character is Character => character != null)
        .sort((a, b) => {
          if (a.id === this.character.parentId) return -1;
          if (b.id === this.character.parentId) return 1;
          return a.id - b.id;
        });
    });
  }

  openRelatedCharacter(character: Character): void {
    if (this.loadingParent || this.parentTransition !== 'idle') return;
    this.pendingParent = character;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.showPendingParent();
    } else {
      this.parentTransition = 'leaving';
    }
  }

  private loadParentName(): void {
    this.parentName = '';
    this.parentCharacter = null;
    const parentId = this.character.parentId;
    if (parentId == null) return;

    this.characterService.getCharacter(parentId).subscribe({
      next: parent => {
        if (this.character.parentId === parentId) {
          this.parentCharacter = parent ?? null;
          this.loadChatLink();
          this.parentName = parent?.shortName || 'Parent';
          if (!this.isMobile()) {
            this.loadLastChatDate();
            this.loadChatFlavor();
          }
        }
      },
      error: () => { /* Keep the link hidden when the parent cannot be resolved. */ }
    });
  }

  openParent(): void {
    const parentId = this.character.parentId;
    if (parentId == null || this.loadingParent || this.parentTransition !== 'idle') return;

    this.loadingParent = true;
    this.characterService.getCharacter(parentId).subscribe({
      next: parent => {
        this.loadingParent = false;
        if (!parent) return;
        this.pendingParent = parent;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          this.showPendingParent();
        } else {
          this.parentTransition = 'leaving';
        }
      },
      error: () => { this.loadingParent = false; }
    });
  }

  onCardAnimationEnd(event: AnimationEvent): void {
    if (event.target !== event.currentTarget) return;
    if (this.parentTransition === 'leaving') {
      this.showPendingParent();
      (event.currentTarget as HTMLElement).scrollTop = 0;
      this.parentTransition = 'entering';
    } else if (this.parentTransition === 'entering') {
      this.parentTransition = 'idle';
    }
  }

  private showPendingParent(): void {
      if (!this.pendingParent) return;
      this.character = this.pendingParent;
      this.pendingParent = null;
      this.loadParentName();
      this.loadRelatedCharacters();
      this.loadChatLink();
      this.chatFlavor = null;
      if (!this.isMobile()) {
        this.loadLastChatDate();
        this.loadChatFlavor();
      }
  }

  async screenshot(_: string) {
    const c = this.displayedCharacter ?? this.character;
    const name = c?.name || 'Unknown Character';

    // --- STEP 1: collect CSS from modal DOM ---
    const modalEl = document.getElementById('characterModal') as HTMLElement | null;
    const nameEl  = document.getElementById('modalName') as HTMLElement | null;

    // Avatar elements
    const imgEl = modalEl?.querySelector('.modalImg') as HTMLImageElement | null;
    const qmEl  = document.getElementById('modalQuestionMark') as HTMLElement | null;

    // Pick a style source (image if present, otherwise the '?' block)
    const avatarRef = imgEl ?? qmEl;
    const avatarCS  = avatarRef ? getComputedStyle(avatarRef) : null;

    // Dimensions / radius from CSS (fallbacks if missing)
    const AVATAR_WIDTH   = Math.round(parseFloat(avatarCS?.width || '160')) || 160;
    const AVATAR_HEIGHT  = this.useFullbody() ? 180 : AVATAR_WIDTH; // 2:3 ratio for tall, 1:1 for others
    const AVATAR_RADIUS = Math.round(parseFloat(avatarCS?.borderRadius || '16')) || 16;

    // Gap between avatar and text column
    const AVATAR_GAP = 16;
    // Margin below avatar before text can move to left edge
    const AVATAR_BOTTOM_MARGIN = 8;

    const modalCS = modalEl ? getComputedStyle(modalEl) : null;
    const nameCS  = nameEl  ? getComputedStyle(nameEl)  : null;

    // Fallback values if CSS isn’t found
    const BG         = modalCS?.backgroundColor || '#0f1115';
    const BORDER     = modalCS?.borderColor     || '#23262d';
    const BORDER_W   = parseFloat(modalCS?.borderWidth || '2') || 2;
    const RADIUS     = parseFloat(modalCS?.borderTopLeftRadius || '16') || 16;

    const TITLE_COLOR = nameCS?.color || '#e6e9ef';
    const TITLE_FONT  = [
      nameCS?.fontWeight || '700',
      nameCS?.fontSize   || '32px',
      nameCS?.fontFamily || 'system-ui, -apple-system, Segoe UI, Inter, sans-serif'
    ].join(' ');

    const titleSize = parseFloat((nameCS?.fontSize || '32px'));

    function wrapText(
      ctx: CanvasRenderingContext2D,
      text: string,
      maxWidth: number
    ): string[] {
      if (!text) return [''];
      // Normalize whitespace + preserve manual newlines
      const paragraphs = String(text).replace(/\s+/g, ' ').split(/\n/);
      const lines: string[] = [];

      for (const para of paragraphs) {
        const words = para.split(' ');
        let cur = '';

        for (const w of words) {
          const test = cur ? cur + ' ' + w : w;
          if (ctx.measureText(test).width <= maxWidth) {
            cur = test;
          } else {
            if (!cur) {
              // word longer than maxWidth; hard-break
              let chunk = '';
              for (const ch of w) {
                const test2 = chunk + ch;
                if (ctx.measureText(test2).width <= maxWidth) {
                  chunk = test2;
                } else {
                  if (chunk) lines.push(chunk);
                  chunk = ch;
                }
              }
              if (chunk) cur = chunk; // start next line with leftover
            } else {
              lines.push(cur);
              cur = w;
            }
          }
        }
        if (cur) lines.push(cur);
      }
      return lines.length ? lines : [''];
    }

    // --- BODY ROWS: Interests / Dislikes / Purpose / Fun Fact ---
    function grabRow(id: string) {
      const el = document.getElementById(id) as HTMLElement | null;
      if (!el) return null;
      const strong = el.querySelector('strong') as HTMLElement | null;

      const full = (el.innerText || '').trim();               // e.g. "Interests: Reading, ..."
      const labelText = (strong?.innerText || '').replace(':', '').trim(); // "Interests"
      const valueText = full.replace(/^.*?:\s*/, '');         // strip leading "Label: "
      const rowCS = getComputedStyle(el);
      const labelCS = strong ? getComputedStyle(strong) : rowCS;

      return {
        id: id,
        label: labelText,
        value: valueText,
        color: rowCS.color || '#e6e9ef',
        labelColor: labelCS.color || rowCS.color || '#e6e9ef',
        labelFont: [
          labelCS.fontWeight || '600',
          labelCS.fontSize   || '16px',
          labelCS.fontFamily || 'system-ui, -apple-system, Segoe UI, Inter, sans-serif'
        ].join(' '),
        valueFont: [
          rowCS.fontWeight || '400',
          rowCS.fontSize   || '16px',
          rowCS.fontFamily || 'system-ui, -apple-system, Segoe UI, Inter, sans-serif'
        ].join(' '),
        lineHeight: parseFloat(rowCS.fontSize || '16px')
      };
    }

    const rows = [
      grabRow('modalSummary'),
      grabRow('modalInterests'),
      grabRow('modalPeeves'),
      grabRow('modalPurpose'),
      grabRow('modalFact'),
      grabRow('modalDescription')
    ].filter(r => r && r.value && r.value.trim().length > 0) as Array<ReturnType<typeof grabRow>>;

    const titleGap = rows.some(r => r?.id === 'modalSummary') ? 4 : 12;

    async function loadImageSafe(src?: string): Promise<HTMLImageElement | undefined> {
      if (!src) return undefined;
      try {
        // handle data: URLs or same-origin fast path
        if (src.startsWith('data:') || src.startsWith(location.origin)) {
          return await new Promise((res, rej) => {
            const img = new Image();
            img.onload = () => res(img);
            img.onerror = rej;
            img.src = src;
          });
        }
        // cross-origin: fetch -> blob -> objectURL to keep canvas untainted
        const resp = await fetch(src, { mode: 'cors' });
        const blob = await resp.blob();
        return await new Promise((res, rej) => {
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => { URL.revokeObjectURL(url); res(img); };
          img.onerror = rej;
          img.src = url;
        });
      } catch {
        return undefined;
      }
    }

    // Prefer the img in the modal if present, else your character data (assetPath/relative)
    const avatarSrc =
      imgEl?.src ??
      (this.character?.img ? this.assetPath(this.character.img) : undefined);

    const avatarImg = await loadImageSafe(avatarSrc);

    // --- STEP 2: setup canvas ---
    const W = Math.max(600, Math.ceil(modalEl?.clientWidth || 800) + 50);
    const P = 24;
    // text column starts to the right of the avatar
    const textX = P + AVATAR_WIDTH + AVATAR_GAP;
    // body rows: label (bold) + value (regular), same line
    const labelGap = 8;
    // available width for text/wrapping
    const contentWidth = W - textX - P;
    // top padding + title + gap + flags (if any) + bottom padding
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));

    // We need a throwaway canvas/ctx to measure with row fonts before real canvas exists
    const measCanvas = document.createElement('canvas');
    const measCtx = measCanvas.getContext('2d')!;

    let bodyHeight = 0;
    const preparedRows = rows.map(r => {
      if (!r) return null;

      const rowGap = r.id === 'modalSummary' ? 14 : 6;
      if (r.id === 'modalSummary') r.valueFont = 'italic ' + r.valueFont;

      const isDescription = r.id === 'modalDescription';

      // For description: no label, starts from left edge (or right edge if tall)
      if (isDescription) {
        measCtx.font = r.valueFont;
        const maxValueWidth = this.useFullbody() ? contentWidth : (W - P - P);
        const valueLines = wrapText(measCtx, r.value || '', maxValueWidth);
        const lineHeight = r.lineHeight;
        const height = valueLines.length * lineHeight + 6;
        bodyHeight += height;
        return { ...r, label: '', labelWidth: 0, valueLines, lineHeight, rowGap, isDescription: true, yPosition: bodyHeight - height };
      }

      // Check if this row will be below the avatar
      const yPosition = bodyHeight;
      const rowStartsAtY = P + titleSize + titleGap + yPosition;
      const avatarBottom = P + AVATAR_HEIGHT;
      const canMoveLeft = !this.useFullbody() && (rowStartsAtY >= avatarBottom + AVATAR_BOTTOM_MARGIN);

      // measure label width using label font
      measCtx.font = r.labelFont;
      const label = r.label ? (r.label + ':') : '';
      const labelWidth = label ? measCtx.measureText(label).width : 0;

      // wrap value using value font - use full width if below avatar, otherwise use text column width
      measCtx.font = r.valueFont;
      const availableWidth = canMoveLeft ? (W - P - P) : contentWidth;
      const maxValueWidth = Math.max(60, availableWidth - (label ? labelWidth + labelGap : 0));
      const valueLines = wrapText(measCtx, r.value || '', maxValueWidth);
      const lineHeight = r.lineHeight;
      const height = valueLines.length * lineHeight + rowGap;

      bodyHeight += height;
      return { ...r, label, labelWidth, valueLines, lineHeight, rowGap, isDescription: false, yPosition };
    });

    // text block height (title + gap + flags + gap + rows)
    const textBlockHeight = Math.ceil(
      titleSize + titleGap + bodyHeight
    );

    // final canvas height must fit both avatar and text
    const H = Math.max(P + AVATAR_HEIGHT + P, P + textBlockHeight + P);

    const canvas = document.createElement('canvas');
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(dpr, dpr);

    // --- STEP 3: use CSS values when drawing ---
    // helper
    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      const rr = Math.min(r, w/2, h/2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    };

    // background + border
    ctx.fillStyle = BG;
    roundRect(0, 0, W, H, RADIUS);
    ctx.fill();

    ctx.strokeStyle = BORDER;
    ctx.lineWidth = BORDER_W;
    roundRect(0.5, 0.5, W - 1, H - 1, RADIUS);
    ctx.stroke();

    const ax = P, ay = P;
    const aw = AVATAR_WIDTH, ah = AVATAR_HEIGHT;
    // rounded-rect clip
    ctx.save();
    ctx.beginPath();
    const r = Math.min(AVATAR_RADIUS, aw / 2, ah / 2);
    ctx.moveTo(ax + r, ay);
    ctx.arcTo(ax + aw, ay, ax + aw, ay + ah, r);
    ctx.arcTo(ax + aw, ay + ah, ax, ay + ah, r);
    ctx.arcTo(ax, ay + ah, ax, ay, r);
    ctx.arcTo(ax, ay, ax + aw, ay, r);
    ctx.closePath();
    ctx.clip();

    // draw image or placeholder
    if (avatarImg) {
      ctx.drawImage(avatarImg, ax, ay, aw, ah);
    } else {
      // match your '?' block colors if you want; simple fallback:
      ctx.fillStyle = '#1c2030';
      ctx.fillRect(ax, ay, aw, ah);
      ctx.fillStyle = '#8ea0ff';
      ctx.font = '900 ' + Math.round(Math.min(aw, ah) * 0.5) + 'px ' + (nameCS?.fontFamily || 'system-ui, -apple-system, Segoe UI, Inter, sans-serif');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', ax + aw / 2, ay + ah / 2);
    }
    ctx.restore();

    let y = P;

    // title
    ctx.fillStyle = TITLE_COLOR;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.font = TITLE_FONT;
    ctx.fillText(name, textX, y);
    y += titleSize + titleGap;

    for (const r of preparedRows) {
      if (!r) continue;
      
      // Special handling for description: no label, starts from left edge (or right edge if tall)
      if (r.isDescription) {
        ctx.fillStyle = r.color;
        ctx.font = r.valueFont;
        const descX = this.useFullbody() ? textX : P;
        for (let i = 0; i < r.valueLines.length; i++) {
          ctx.fillText(r.valueLines[i], descX, y);
          y += r.lineHeight;
        }
        y += 6;
        continue;
      }

      // Check if this row is below the avatar (in blank space to the left)
      const rowStartsAtY = P + titleSize + titleGap + r.yPosition;
      const avatarBottom = P + AVATAR_HEIGHT;
      const canMoveLeft = !this.useFullbody() && (rowStartsAtY >= avatarBottom + AVATAR_BOTTOM_MARGIN);

      const rowX = canMoveLeft ? P : textX;

      // label
      ctx.fillStyle = r.labelColor;
      ctx.font = r.labelFont;
      ctx.fillText(r.label, rowX, y);

      // value
      ctx.fillStyle = r.color;
      ctx.font = r.valueFont;
      const startX = rowX + (r.label ? r.labelWidth + labelGap : 0);
      for (let i = 0; i < r.valueLines.length; i++) {
        ctx.fillText(r.valueLines[i], startX, y);
        y += r.lineHeight;
      }
      y += r.rowGap;
    }

    // --- STEP 4: export as before ---
    const blob: Blob = await new Promise(res => canvas.toBlob(b => res(b!), 'image/png', 1));
    try {
      await navigator.clipboard.write([
        new (window as any).ClipboardItem({ 'image/png': blob })
      ]);
      alert('Card copied to clipboard.');
    } catch {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = (c?.shortName || name) + '.png';
      a.click();
      URL.revokeObjectURL(url);
    }
  }
}
