export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const bitDepth = 16;
    const samples = buffer.length * numChannels;
    const byteRate = (sampleRate * numChannels * bitDepth) / 8;
    const blockAlign = (numChannels * bitDepth) / 8;
    const dataSize = samples * (bitDepth / 8);
    const bufferOut = new ArrayBuffer(44 + dataSize);
    const view = new DataView(bufferOut);

    const write = (offset: number, str: string) =>
        [...str].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));

    write(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    write(8, 'WAVE');
    write(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    write(36, 'data');
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < buffer.length; i++) {
        for (let ch = 0; ch < numChannels; ch++) {
            const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
            view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
            offset += 2;
        }
    }

    return new Blob([bufferOut], { type: 'audio/wav' });
}

export async function trimAudioTo10Seconds(arrayBuffer: ArrayBuffer): Promise<string> {
    const audioContext = new AudioContext();
    const decoded = await audioContext.decodeAudioData(arrayBuffer.slice(0));
    const duration = Math.min(10, decoded.duration);
    const sampleRate = decoded.sampleRate;
    const numberOfChannels = decoded.numberOfChannels;
    const frameCount = Math.floor(duration * sampleRate);

    const trimmed = audioContext.createBuffer(numberOfChannels, frameCount, sampleRate);
    for (let ch = 0; ch < numberOfChannels; ch++) {
        const original = decoded.getChannelData(ch);
        trimmed.copyToChannel(original.slice(0, frameCount), ch);
    }

    const wavBlob = audioBufferToWavBlob(trimmed);
    await audioContext.close();
    return URL.createObjectURL(wavBlob);
}
