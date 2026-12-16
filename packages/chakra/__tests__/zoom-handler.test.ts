import { describe, it, expect, vi } from 'vitest';
import { ZoomHandler } from '@/components/scene-viewer-2d/zoom-handler';

describe('ZoomHandler zoom readout', () => {
  it('starts at 100 percent, or at the given level', () => {
    expect(new ZoomHandler().get()).toBe(100);
    expect(new ZoomHandler(250).get()).toBe(250);
  });

  it('publishes the level to every subscriber', () => {
    const handler = new ZoomHandler();
    const first = vi.fn();
    const second = vi.fn();
    handler.subscribe(first);
    handler.subscribe(second);

    handler.notify(137);

    expect(handler.get()).toBe(137);
    expect(first).toHaveBeenCalledWith(137);
    expect(second).toHaveBeenCalledWith(137);
  });

  it('ignores a level it is already at, so a wheel tick that lands on the same percentage does not re-render readouts', () => {
    const handler = new ZoomHandler(100);
    const cb = vi.fn();
    handler.subscribe(cb);

    handler.notify(100);

    expect(cb).not.toHaveBeenCalled();
  });

  it('stops publishing to a subscriber once it unsubscribes', () => {
    const handler = new ZoomHandler();
    const cb = vi.fn();
    const unsubscribe = handler.subscribe(cb);

    handler.notify(120);
    unsubscribe();
    handler.notify(140);

    expect(cb).toHaveBeenCalledTimes(1);
    expect(cb).toHaveBeenCalledWith(120);
    // The level is still tracked, so a readout mounting later seeds correctly.
    expect(handler.get()).toBe(140);
  });

  it('keeps its methods bound when they are destructured', () => {
    const handler = new ZoomHandler();
    const cb = vi.fn();
    const { notify, subscribe, get } = handler;

    subscribe(cb);
    notify(80);

    expect(get()).toBe(80);
    expect(cb).toHaveBeenCalledWith(80);
  });
});

describe('ZoomHandler fit modes', () => {
  it('runs the registered fit for that mode only', () => {
    const handler = new ZoomHandler();
    const fitMap = vi.fn();
    const fitRobots = vi.fn();
    handler.registerFitMode('map', fitMap);
    handler.registerFitMode('robots', fitRobots);

    handler.fit('map');

    expect(fitMap).toHaveBeenCalledTimes(1);
    expect(fitRobots).not.toHaveBeenCalled();
  });

  it('fits again on every call, so pressing Fit after panning refits', () => {
    const handler = new ZoomHandler();
    const fitMap = vi.fn();
    handler.registerFitMode('map', fitMap);

    handler.fit('map');
    handler.fit('map');
    handler.fit('map');

    expect(fitMap).toHaveBeenCalledTimes(3);
  });

  it('does nothing for a mode nothing has registered', () => {
    const handler = new ZoomHandler();

    expect(() => handler.fit('robots')).not.toThrow();
    expect(handler.canFit('robots')).toBe(false);
  });

  it('reports which modes can be fitted', () => {
    const handler = new ZoomHandler();
    expect(handler.canFit('map')).toBe(false);

    handler.registerFitMode('map', vi.fn());

    expect(handler.canFit('map')).toBe(true);
  });

  it('replaces the previous fit when a mode is registered again', () => {
    const handler = new ZoomHandler();
    const stale = vi.fn();
    const fresh = vi.fn();
    handler.registerFitMode('map', stale);
    handler.registerFitMode('map', fresh);

    handler.fit('map');

    expect(stale).not.toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledTimes(1);
  });

  it('drops the fit on unregister, so an unmounted viewport is not called', () => {
    const handler = new ZoomHandler();
    const fitMap = vi.fn();
    const unregister = handler.registerFitMode('map', fitMap);

    unregister();
    handler.fit('map');

    expect(fitMap).not.toHaveBeenCalled();
    expect(handler.canFit('map')).toBe(false);
  });

  it('leaves a newer registration alone when an older one unregisters late', () => {
    const handler = new ZoomHandler();
    const stale = vi.fn();
    const fresh = vi.fn();
    const unregisterStale = handler.registerFitMode('map', stale);
    handler.registerFitMode('map', fresh);

    unregisterStale();
    handler.fit('map');

    expect(fresh).toHaveBeenCalledTimes(1);
    expect(handler.canFit('map')).toBe(true);
  });
});
