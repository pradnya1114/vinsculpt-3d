export class AudioAnalyzer {
  audioContext: AudioContext | null = null;
  analyser: AnalyserNode | null = null;
  source: MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null = null;
  dest: MediaStreamAudioDestinationNode | null = null;
  dataArray: Uint8Array | null = null;
  timeDataArray: Uint8Array | null = null;
  microphoneStream: MediaStream | null = null;

  constructor() {
    this.reset();
  }

  reset() {
    this.audioContext = null;
    this.analyser = null;
    this.source = null;
    this.dest = null;
    this.dataArray = null;
    this.timeDataArray = null;
  }

  async initializeMicrophone(): Promise<void> {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.source = this.audioContext.createMediaStreamSource(this.microphoneStream);
      this.setupAnalyser();
    } catch (error) {
      console.error("Error accessing microphone:", error);
      throw error;
    }
  }

  async initializeFile(file: File): Promise<HTMLAudioElement> {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const audioEl = new Audio(URL.createObjectURL(file));
    this.source = this.audioContext.createMediaElementSource(audioEl);
    this.setupAnalyser();
    return audioEl;
  }

  private setupAnalyser() {
    if (!this.audioContext || !this.source) return;

    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 512; // Controls resolution (256 frequency bins)
    this.analyser.smoothingTimeConstant = 0.8;
    
    // Create destination for recording
    this.dest = this.audioContext.createMediaStreamDestination();

    this.source.connect(this.analyser);
    this.source.connect(this.dest);

    // If it's a file, we also connect to destination to hear it. 
    // If microphone, usually we don't to avoid feedback, unless specified.
    if (this.source instanceof MediaElementAudioSourceNode) {
        this.source.connect(this.audioContext.destination);
    }

    const bufferLength = this.analyser.frequencyBinCount;
    this.dataArray = new Uint8Array(bufferLength);
    this.timeDataArray = new Uint8Array(bufferLength);
  }

  getFrequencyData(): Uint8Array {
    if (this.analyser && this.dataArray) {
      this.analyser.getByteFrequencyData(this.dataArray);
      return this.dataArray;
    }
    // Return a dummy array of correct size (fftSize/2) to prevent NaN in visualizers
    return new Uint8Array(256);
  }

  getTimeDomainData(): Uint8Array {
    if (this.analyser && this.timeDataArray) {
      this.analyser.getByteTimeDomainData(this.timeDataArray);
      return this.timeDataArray;
    }
    return new Uint8Array(256);
  }

  getAverageVolume(): number {
    if (!this.analyser || !this.dataArray) return 0;
    this.analyser.getByteFrequencyData(this.dataArray);
    let values = 0;
    const length = this.dataArray.length;
    for (let i = 0; i < length; i++) {
      values += this.dataArray[i];
    }
    return values / length;
  }

  getAudioStream(): MediaStream | null {
      return this.dest ? this.dest.stream : null;
  }

  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  stop() {
    if (this.microphoneStream) {
      this.microphoneStream.getTracks().forEach(track => track.stop());
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
    this.reset();
  }
}

export const audioAnalyzer = new AudioAnalyzer();