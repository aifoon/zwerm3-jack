/**
 * Tests for the Jacktrip command lines. These need no Jack server.
 */

import {
  buildJacktripHubClientArgs,
  buildJacktripHubServerArgs,
  buildJacktripP2PClientArgs,
  buildJacktripP2PServerArgs,
} from './JacktripArgs';
import { HubPatchMode } from '../enums';

describe('Jacktrip arguments', () => {
  test('hub client keeps the command line of the previous version', () => {
    const args = buildJacktripHubClientArgs({
      host: '192.168.50.192',
      channels: 1,
      queueBuffer: 32,
      bitRate: 16,
      redundancy: 1,
      clientName: 'bee21',
      connectDefaultAudioPorts: false,
      localPort: 4464,
      remotePort: 4495,
      receiveChannels: 1,
      sendChannels: 1,
    }).toStringArray();

    expect(args.join(' ')).toBe(
      '-C 192.168.50.192 -n 1 -z -q 32 -b 16 -O io -r 1 -J bee21 -K bee21-remote -D -B 4464 -P 4495 --receivechannels 1 --sendchannels 1 --udprt'
    );
  });

  test('hub server keeps the command line of the previous version', () => {
    const args = buildJacktripHubServerArgs({
      hubPatchMode: HubPatchMode.NoConnections,
      channels: 1,
      queueBuffer: 32,
      bitRate: 16,
      localPort: 4495,
      connectDefaultAudioPorts: false,
    }).toStringArray();

    expect(args.join(' ')).toBe(
      '-S -p 5 -n 1 -z -q 32 -b 16 -O io -B 4495 -D --udprt'
    );
  });

  test('a regulator buffer strategy uses milliseconds and drops -z', () => {
    const args = buildJacktripHubClientArgs({
      queueBuffer: 30,
      bufferStrategy: 3,
    }).toStringArray();

    expect(args.join(' ')).toContain('-q 30 --bufstrategy 3');
    expect(args).not.toContain('-z');
  });

  test('hub client can choose its name on the hub server', () => {
    expect(
      buildJacktripHubClientArgs({ clientName: 'bee21', remoteName: 'bee21' })
        .toStringArray()
        .join(' ')
    ).toContain('-J bee21 -K bee21 ');
  });

  test('zeroUnderrun can be forced on or off', () => {
    expect(
      buildJacktripP2PServerArgs({ zeroUnderrun: false }).toStringArray()
    ).not.toContain('-z');
    expect(
      buildJacktripP2PServerArgs({
        bufferStrategy: 3,
        zeroUnderrun: true,
      }).toStringArray()
    ).toContain('-z');
  });

  test('hub server sends redundant packets only when asked for', () => {
    expect(buildJacktripHubServerArgs({}).toStringArray()).not.toContain('-r');
    expect(
      buildJacktripHubServerArgs({ redundancy: 2 }).toStringArray().join(' ')
    ).toContain('-r 2');
  });

  test('hub server gets its own UDP ports only when asked for', () => {
    expect(buildJacktripHubServerArgs({}).toStringArray()).not.toContain('-U');
    expect(
      buildJacktripHubServerArgs({ localPort: 4495, udpBasePort: 14500 })
        .toStringArray()
        .join(' ')
    ).toContain('-B 4495 -U 14500');
  });

  test('statistics are off unless an interval is given', () => {
    expect(buildJacktripHubClientArgs({}).toStringArray()).not.toContain('-I');
    expect(
      buildJacktripHubClientArgs({ ioStatInterval: 5 })
        .toStringArray()
        .join(' ')
    ).toContain('-I 5');
  });

  test('p2p client and server keep their command lines', () => {
    expect(
      buildJacktripP2PClientArgs({
        host: '192.168.50.121',
        channels: 1,
        queueBuffer: 32,
        clientName: 'bee21',
        localPort: 4465,
        remotePort: 4464,
        connectDefaultAudioPorts: false,
        receiveChannels: 1,
        sendChannels: 1,
      })
        .toStringArray()
        .join(' ')
    ).toBe(
      '-c 192.168.50.121 -n 1 -z -q 32 -b 16 -r 1 -J bee21 -B 4465 -P 4464 -D --receivechannels 1 --sendchannels 1 --udprt'
    );

    expect(
      buildJacktripP2PServerArgs({
        channels: 1,
        queueBuffer: 32,
        clientName: 'bee21',
        localPort: 4464,
        connectDefaultAudioPorts: false,
        receiveChannels: 1,
        sendChannels: 1,
      })
        .toStringArray()
        .join(' ')
    ).toBe(
      '-s -n 1 -z -q 32 -b 16 -r 1 -J bee21 -B 4464 -D --receivechannels 1 --sendchannels 1 --udprt'
    );
  });
});
