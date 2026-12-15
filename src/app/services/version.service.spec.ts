import { CURRENT_VERSION, VersionService } from './version.service';
import { HISTORY } from '../components/changelog/history';
import { environment } from '../../environments/environment';

describe('VersionService', () => {
  const key = 'lt-prompter-version';
  beforeEach(() => localStorage.removeItem(key));
  afterEach(() => localStorage.removeItem(key));

  it('uses the release displayed on the help page and orders it after the history', () => {
    expect(CURRENT_VERSION.versionNumber).toBe(environment.version);
    expect(CURRENT_VERSION.id).toBeGreaterThan(Math.max(...HISTORY.map(v => v.id)));
  });

  it('announces an upgrade exactly once, including a two-digit minor version', () => {
    localStorage.setItem(key, '1.9.1');
    expect(new VersionService().hasUpdate()).toBeTrue();
    expect(localStorage.getItem(key)).toBe(CURRENT_VERSION.versionNumber);
    expect(new VersionService().hasUpdate()).toBeFalse();
  });

  it('stays silent on first use and rollback', () => {
    expect(new VersionService().hasUpdate()).toBeFalse();
    localStorage.setItem(key, '999.0.0');
    expect(new VersionService().hasUpdate()).toBeFalse();
  });
});
