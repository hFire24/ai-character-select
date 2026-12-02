import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { By } from '@angular/platform-browser';
import { CharacterGrid } from '../character-grid/character-grid';
import { Character } from '../../services/character.service';
import { Roster } from './roster';

describe('Roster', () => {
  let component: Roster;
  let fixture: ComponentFixture<Roster>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
      imports: [Roster]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Roster);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('replaces roster portraits with character IDs until panic mode is turned off', () => {
    const grid = fixture.debugElement.query(By.directive(CharacterGrid)).componentInstance as CharacterGrid;
    grid.characters = [{
      id: 42, name: 'Test Character', shortName: 'Test', status: 'active', img: 'main/Test.png'
    } as Character];
    grid.isLoading = false;
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const panicSwitch = host.querySelector<HTMLInputElement>('input[role="switch"]')!;
    expect(host.querySelector('app-character-grid img')).not.toBeNull();

    panicSwitch.click();
    fixture.detectChanges();
    expect(panicSwitch.checked).toBeTrue();
    expect(host.querySelector('app-character-grid img')).toBeNull();
    expect(host.querySelector('.roster-character-id')?.textContent?.trim()).toBe('42');

    panicSwitch.click();
    fixture.detectChanges();
    expect(panicSwitch.checked).toBeFalse();
    expect(host.querySelector('app-character-grid img')).not.toBeNull();
  });
});
