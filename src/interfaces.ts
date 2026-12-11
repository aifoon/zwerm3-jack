/**
 * Interfaces for our library
 */

import { BitRate, HubPatchMode } from './enums';

export interface JackPaths {
  jackConnect: string;
  jackDisconnect: string;
  jackDmp: string;
  jackLsp: string;
}

export interface JacktripPaths {
  jackTrip: string;
}

export interface JackPathsOptions {
  jackVersion: string;
}

export interface JacktripParams {
  channels?: number;
  debug?: boolean;
  queueBuffer?: number;
  realtimePriority?: boolean;
  localPort?: number;
  connectDefaultAudioPorts?: boolean;
  /**
   * The Jacktrip buffer strategy (--bufstrategy). Leave it out (or -1) for
   * the classic queue. With 3 or 4 Jacktrip conceals late or lost packets,
   * and queueBuffer becomes a tolerance in milliseconds instead of a number
   * of packets.
   */
  bufferStrategy?: number;
  /**
   * Play silence when a packet is missing (-z). Defaults to true for the
   * classic queue and false when bufferStrategy is 3 or 4.
   */
  zeroUnderrun?: boolean;
  /**
   * Print network statistics every x seconds (-I). 0 or left out is off.
   */
  ioStatInterval?: number;
}

export interface JacktripHubServerParams extends JacktripParams {
  bitRate?: BitRate;
  hubPatchMode?: HubPatchMode;
  redundancy?: number;
  /**
   * The first UDP port the hub server gives to its clients (-U); client n
   * gets this port + n. Left out, Jacktrip starts at 61002 plus the
   * distance of localPort from 4464. That range lies inside the ports an
   * operating system hands out to other programs, and the hub server stops
   * altogether when one of its ports is taken.
   */
  udpBasePort?: number;
}

export interface JacktripHubClientParams extends JacktripParams {
  bitRate?: BitRate;
  clientName?: string;
  host?: string;
  receiveChannels?: number;
  redundancy?: number;
  sendChannels?: number;
  remotePort?: number;
  compressor?: boolean;
  /**
   * The name this client gets in Jack on the hub server (-K).
   * Defaults to `${clientName}-remote`.
   */
  remoteName?: string;
}

export interface JacktripP2PServerParams extends JacktripParams {
  bitRate?: BitRate;
  clientName?: string;
  receiveChannels?: number;
  redundancy?: number;
  sendChannels?: number;
}

export interface JacktripP2PClientParams extends JacktripP2PServerParams {
  host?: string;
  remotePort?: number;
}

export interface JackParams {
  device?: string;
  inputChannels?: number;
  outputChannels?: number;
  sampleRate?: number;
  bufferSize?: number;
  periods?: number;
}

export interface JacktripP2PClient {
  localPort: number;
  clientName: string;
  host: string;
}

export interface RunningCommand {
  command: string;
  pid: number | undefined;
  params:
    | JacktripP2PClientParams
    | JacktripP2PServerParams
    | JacktripHubClientParams
    | JacktripHubServerParams
    | JackParams;
}

export interface HubClients {
  sendChannels: string[];
  receiveChannels: string[];
}

export interface SystemClients {
  captureChannels: string[];
  playbackChannels: string[];
}

export interface ChannelConnection {
  source: string;
  destination: string;
}

export interface Config {
  unit: number;
}

export interface OptionalParams {
  // eslint-disable-next-line no-unused-vars
  onLog?: (message: string) => void;
}
