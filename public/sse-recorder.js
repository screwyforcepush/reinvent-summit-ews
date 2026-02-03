// SSE Recorder and Player
// A simple tool to record and replay Server-Sent Events for testing

// Use an immediately invoked function expression (IIFE) to avoid polluting global namespace
(function() {
  // Create the recorder instance
  const sseRecorder = {
    recordings: {},
    activeRecording: null,
    player: null,
    originalEventSource: window.EventSource,
    minimumEventDelay: 100, // Add a minimum delay between events in milliseconds

    // Start recording SSE events from a specific URL
    startRecording: function(url) {
      console.log(`Starting to record SSE events from ${url}`);
      this.activeRecording = {
        url,
        startTime: Date.now(),
        events: []
      };
      
      // Save this recording
      this.recordings[url] = this.activeRecording;
      return this.activeRecording;
    },

    // Stop the current recording
    stopRecording: function() {
      if (!this.activeRecording) {
        console.warn('No active recording to stop');
        return null;
      }
      
      const recording = this.activeRecording;
      recording.endTime = Date.now();
      recording.duration = recording.endTime - recording.startTime;
      
      console.log(`Stopped recording. Captured ${recording.events.length} events over ${recording.duration}ms`);
      this.activeRecording = null;
      return recording;
    },

    // Record an event
    recordEvent: function(event, url) {
      if (!this.activeRecording || this.activeRecording.url !== url) {
        return;
      }
      
      this.activeRecording.events.push({
        type: event.type || 'message',
        data: event.data,
        timestamp: Date.now(),
        timeSinceStart: Date.now() - this.activeRecording.startTime
      });
    },

    // Save recordings to localStorage
    saveRecordings: function() {
      localStorage.setItem('sse-recordings', JSON.stringify(this.recordings));
      console.log('Recordings saved to localStorage');
    },

    // Load recordings from localStorage
    loadRecordings: function() {
      const saved = localStorage.getItem('sse-recordings');
      if (saved) {
        this.recordings = JSON.parse(saved);
        console.log('Recordings loaded from localStorage');
        return this.recordings;
      }
      return null;
    },

    // Play back a recorded session
    playRecording: function(url, options = {}) {
      const recording = this.recordings[url];
      if (!recording) {
        console.error(`No recording found for ${url}`);
        return null;
      }
      
      const defaults = {
        speedFactor: 1.0,
        onStart: () => {},
        onEvent: () => {},
        onComplete: () => {}
      };
      
      const settings = { ...defaults, ...options };
      
      console.log(`Playing back recording from ${url} with ${recording.events.length} events`);
      settings.onStart(recording);
      
      let lastEventTime = 0;
      const startTime = Date.now();
      
      const player = {
        recording,
        isPlaying: true,
        timers: []
      };
      
      // Schedule each event
      recording.events.forEach((event, index) => {
        const delay = index === 0 ? 0 : (event.timeSinceStart - lastEventTime) / settings.speedFactor;
        lastEventTime = event.timeSinceStart;
        
        const timerId = setTimeout(() => {
          if (!player.isPlaying) return;
          
          settings.onEvent(event, index, recording);
        }, delay);
        
        player.timers.push(timerId);
      });
      
      // Schedule completion
      const completionTimer = setTimeout(() => {
        if (!player.isPlaying) return;
        player.isPlaying = false;
        
        settings.onComplete(recording);
        console.log(`Playback of ${url} complete`);
      }, recording.duration / settings.speedFactor);
      
      player.timers.push(completionTimer);
      this.player = player;
      
      return player;
    },

    // Stop current playback
    stopPlayback: function() {
      if (!this.player) {
        console.warn('No active playback to stop');
        return;
      }
      
      this.player.isPlaying = false;
      this.player.timers.forEach(timerId => clearTimeout(timerId));
      console.log('Playback stopped');
    },

    // Create a mock EventSource that plays back recorded events
    createMockEventSource: function(url, options = {}) {
      const recording = this.recordings[url];
      if (!recording) {
        console.error(`No recording found for ${url}`);
        return null;
      }
      
      const recorder = this;
      
      // Create a mock EventSource
      const mockSource = new EventTarget();
      mockSource.url = url;
      mockSource.readyState = 1; // OPEN
      mockSource.close = function() {
        mockSource.readyState = 2; // CLOSED
        recorder.stopPlayback();
        if (typeof mockSource.onclose === 'function') {
          mockSource.onclose();
        }
      };
      
      // Start playback
      this.playRecording(url, {
        ...options,
        onStart: function(recording) {
          // Dispatch open event
          const openEvent = new Event('open');
          mockSource.dispatchEvent(openEvent);
          if (typeof mockSource.onopen === 'function') {
            mockSource.onopen(openEvent);
          }
          
          if (options.onStart) options.onStart(recording);
        },
        onEvent: function(event, index, recording) {
          // Create and dispatch event
          const newEvent = new Event(event.type);
          // Copy all data properties from the original event
          Object.assign(newEvent, { data: event.data });
          
          // Add a minimum delay between events
          setTimeout(() => {
            mockSource.dispatchEvent(newEvent);
            
            // Call the specific handler
            const handlerName = `on${event.type}`;
            if (typeof mockSource[handlerName] === 'function') {
              mockSource[handlerName](newEvent);
            }
            
            if (options.onEvent) options.onEvent(event, index, recording);
          }, recorder.minimumEventDelay);
        },
        onComplete: function(recording) {
          mockSource.close();
          if (options.onComplete) options.onComplete(recording);
        }
      });
      
      return mockSource;
    },

    // Install hook to intercept and record all EventSource instances
    installRecordingHook: function() {
      const recorder = this;
      
      // Replace the EventSource constructor with our instrumented version
      window.EventSource = function(url, options) {
        // Create the actual EventSource
        const realSource = new recorder.originalEventSource(url, options);
        
        // Start recording when this source is created
        recorder.startRecording(url);
        
        // Add event listeners to record events
        const originalAddEventListener = realSource.addEventListener;
        realSource.addEventListener = function(type, listener, options) {
          // Add a wrapper to record the event
          const wrappedListener = function(event) {
            recorder.recordEvent(event, url);
            listener.call(this, event);
          };
          
          return originalAddEventListener.call(this, type, wrappedListener, options);
        };
        
        // Hook standard event handlers
        const originalSetters = {};
        ['onmessage', 'onopen', 'onerror', 'onclose'].forEach(handler => {
          const descriptor = Object.getOwnPropertyDescriptor(realSource.__proto__, handler);
          if (descriptor && descriptor.set) {
            originalSetters[handler] = descriptor.set;
            
            Object.defineProperty(realSource, handler, {
              set: function(fn) {
                if (typeof fn === 'function') {
                  const wrapped = function(event) {
                    recorder.recordEvent(event, url);
                    return fn.call(this, event);
                  };
                  originalSetters[handler].call(this, wrapped);
                } else {
                  originalSetters[handler].call(this, fn);
                }
              }
            });
          }
        });
        
        // Add a method to stop recording
        realSource._stopRecording = function() {
          recorder.stopRecording();
        };
        
        // Hook close method to stop recording
        const originalClose = realSource.close;
        realSource.close = function() {
          recorder.stopRecording();
          return originalClose.call(this);
        };
        
        return realSource;
      };
      
      // Copy over static properties
      window.EventSource.prototype = this.originalEventSource.prototype;
      window.EventSource.CONNECTING = this.originalEventSource.CONNECTING;
      window.EventSource.OPEN = this.originalEventSource.OPEN;
      window.EventSource.CLOSED = this.originalEventSource.CLOSED;
      
      console.log('SSE recording hook installed');
    },

    // Remove the recording hook and restore original EventSource
    removeRecordingHook: function() {
      window.EventSource = this.originalEventSource;
      console.log('SSE recording hook removed');
    },

    // Enable mock mode to replace all EventSource with mock players
    enableMockMode: function(minimumDelay) {
      const recorder = this;
      
      // Set custom minimum delay if provided
      if (minimumDelay !== undefined) {
        this.minimumEventDelay = minimumDelay;
      }
      
      // Replace the EventSource constructor with our mock version
      window.EventSource = function(url, options) {
        if (recorder.recordings[url]) {
          console.log(`Using mock EventSource for ${url} with minimum event delay of ${recorder.minimumEventDelay}ms`);
          return recorder.createMockEventSource(url, options);
        } else {
          console.log(`No recording for ${url}, using real EventSource`);
          return new recorder.originalEventSource(url, options);
        }
      };
      
      // Copy over static properties
      window.EventSource.prototype = this.originalEventSource.prototype;
      window.EventSource.CONNECTING = this.originalEventSource.CONNECTING;
      window.EventSource.OPEN = this.originalEventSource.OPEN;
      window.EventSource.CLOSED = this.originalEventSource.CLOSED;
      
      console.log('SSE mock mode enabled');
    },

    // Disable mock mode
    disableMockMode: function() {
      window.EventSource = this.originalEventSource;
      console.log('SSE mock mode disabled');
    }
  };

  // Export to window object
  window.sseRecorder = sseRecorder;
  console.log('SSE Recorder initialized and ready to use');
})(); 