/// <reference types="vitest" />
import { mount, flushPromises } from '@vue/test-utils'
import VideoCard from '../components/VideoCard.vue'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

describe('VideoCard.vue', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ title: 'Fetched Title' })
    })));
  })

  afterEach(() => {
    vi.unstubAllGlobals();
  })

  it('shows a thumbnail first, then an iframe with the correct src when clicked', async () => {
    const videoUrl = 'https://www.youtube.com/embed/testid';
    const wrapper = mount(VideoCard, {
      props: { id: 'card1', videoUrl }
    })
    expect(wrapper.find('iframe').exists()).toBe(false);

    await wrapper.find('.video_thumbnail').trigger('click');
    const iframe = wrapper.find('iframe');
    expect(iframe.exists()).toBe(true);
    expect(iframe.attributes('src')).toBe(videoUrl);
  })

  it('fetches the title and shows it on the thumbnail without clicking', async () => {
    const wrapper = mount(VideoCard, {
      props: { id: 'card1', videoUrl: 'https://www.youtube.com/embed/abc123' }
    })
    await flushPromises();

    expect(wrapper.find('.thumbnail_title').text()).toBe('Fetched Title');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toContain(encodeURIComponent('https://www.youtube.com/watch?v=abc123'));
    expect(JSON.parse(localStorage.getItem('videoTitles'))).toEqual({ abc123: 'Fetched Title' });
  })

  it('uses a cached title without fetching', async () => {
    localStorage.setItem('videoTitles', JSON.stringify({ cached1: 'Cached Title' }));
    const wrapper = mount(VideoCard, {
      props: { id: 'card1', videoUrl: 'https://www.youtube.com/embed/cached1' }
    })
    await flushPromises();

    expect(wrapper.find('.thumbnail_title').text()).toBe('Cached Title');
    expect(fetch).not.toHaveBeenCalled();
  })

  it('shows no title if the lookup fails', async () => {
    fetch.mockImplementation(() => Promise.resolve({ ok: false }));
    const wrapper = mount(VideoCard, {
      props: { id: 'card1', videoUrl: 'https://www.youtube.com/embed/missing' }
    })
    await flushPromises();

    expect(wrapper.find('.thumbnail_title').exists()).toBe(false);
  })
})
