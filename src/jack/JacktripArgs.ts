/**
 * Builds the command line arguments for every Jacktrip mode.
 * Kept separate from the process spawning so the arguments can be tested
 * without a running Jack server.
 */

import { BitRate, HubPatchMode } from '../enums';
import {
  JacktripHubClientParams,
  JacktripHubServerParams,
  JacktripP2PClientParams,
  JacktripP2PServerParams,
  JacktripParams,
} from '../interfaces';
import { CLIParams } from '../CLIParams';
import {
  BitRateNotValidException,
  HubPatchModeNotValidException,
} from '../exceptions';
import { validateBitRate, validateHubPatchMode } from '../validators';
import { JACKTRIP_DEFAULT_CLIENT_NAME } from '../consts';

/**
 * The buffer strategies from which on Jacktrip uses the "regulator"
 * (packet loss concealment). With these, the queue buffer is a tolerance
 * in milliseconds instead of a number of packets.
 */
const FIRST_REGULATOR_BUFFER_STRATEGY = 3;

/**
 * Is the given buffer strategy a regulator strategy?
 * @param bufferStrategy The Jacktrip buffer strategy (-1 means "not set")
 */
export const isRegulatorBufferStrategy = (bufferStrategy = -1): boolean =>
  bufferStrategy >= FIRST_REGULATOR_BUFFER_STRATEGY;

/**
 * Adds the arguments that define how incoming audio is buffered:
 * the queue, the buffer strategy and what to play on an underrun.
 */
const addBufferParams = (
  cliParams: CLIParams,
  { queueBuffer = 4, bufferStrategy = -1, zeroUnderrun }: JacktripParams
) => {
  const regulator = isRegulatorBufferStrategy(bufferStrategy);

  // Play zeros when a packet is missing. This only has a meaning for the
  // classic queue; the regulator conceals the missing packet itself.
  if (zeroUnderrun ?? !regulator) cliParams.addParam({ flag: '-z' });

  // Classic queue: number of packets (defaults 4)
  // Regulator: tolerance in milliseconds
  cliParams.addParam({ flag: '-q', value: queueBuffer.toString() });

  // The buffer strategy (only when asked for, otherwise the Jacktrip default)
  if (bufferStrategy !== -1) {
    cliParams.addParam({
      flag: '--bufstrategy',
      value: bufferStrategy.toString(),
    });
  }
};

/**
 * Adds the arguments every Jacktrip mode ends with
 */
const addCommonTrailingParams = (
  cliParams: CLIParams,
  { debug = false, realtimePriority = true, ioStatInterval = 0 }: JacktripParams
) => {
  // Sets debug mode
  if (debug) cliParams.addParam({ flag: '-V' });

  // Enable realtime priority for the networking threads
  if (realtimePriority) cliParams.addParam({ flag: '--udprt' });

  // Print network statistics every x seconds
  if (ioStatInterval > 0) {
    cliParams.addParam({ flag: '-I', value: ioStatInterval.toString() });
  }
};

/**
 * Arguments for a Jacktrip Hub Server
 */
export const buildJacktripHubServerArgs = (
  params: JacktripHubServerParams
): CLIParams => {
  const {
    hubPatchMode = HubPatchMode.NoConnections,
    bitRate = BitRate.Sixteen,
    channels = 2,
    redundancy = 1,
    localPort = 4464,
    connectDefaultAudioPorts = true,
    udpBasePort,
  } = params;

  if (!validateHubPatchMode(hubPatchMode))
    throw new HubPatchModeNotValidException();
  if (!validateBitRate(bitRate)) throw new BitRateNotValidException();

  const cliParams = new CLIParams();

  // Set to Hub server mode
  cliParams.addParam({ flag: '-S' });

  // Define the hubPatchMode
  // more info: https://ccrma.stanford.edu/docs/common/IETF.html#hub-patching
  cliParams.addParam({ flag: '-p', value: hubPatchMode.toString() });

  // Define the amount of channels (defaults 2)
  if (channels !== -1)
    cliParams.addParam({ flag: '-n', value: channels.toString() });

  // Queue, buffer strategy and underrun behaviour
  addBufferParams(cliParams, params);

  // Add the bit rate (defaults 16)
  cliParams.addParam({ flag: '-b', value: bitRate.toString() });

  // Add the overflow limiting on both incoming and outgoing audio
  cliParams.addParam({ flag: '-O', value: 'io' });

  // Packet redundancy, only when asked for (defaults 1)
  if (redundancy > 1)
    cliParams.addParam({ flag: '-r', value: redundancy.toString() });

  // Set the local port
  cliParams.addParam({ flag: '-B', value: localPort.toString() });

  // The first UDP port for the clients, only when asked for
  if (udpBasePort !== undefined)
    cliParams.addParam({ flag: '-U', value: udpBasePort.toString() });

  // If we don't want to connect the default audio ports
  if (!connectDefaultAudioPorts) cliParams.addParam({ flag: '-D' });

  addCommonTrailingParams(cliParams, params);

  return cliParams;
};

/**
 * Arguments for a Jacktrip Hub Client
 */
export const buildJacktripHubClientArgs = (
  params: JacktripHubClientParams
): CLIParams => {
  const {
    clientName = JACKTRIP_DEFAULT_CLIENT_NAME,
    host = 'localhost',
    channels = 2,
    bitRate = BitRate.Sixteen,
    redundancy = 1,
    sendChannels = 2,
    receiveChannels = 2,
    localPort = 4464,
    remotePort = 4464,
    connectDefaultAudioPorts = true,
    compressor = false,
    remoteName = `${clientName}-remote`,
  } = params;

  if (!validateBitRate(bitRate)) throw new BitRateNotValidException();

  const cliParams = new CLIParams();

  // Hub client mode
  cliParams.addParam({ flag: '-C', value: host });

  // Define the amount of channels (defaults 2)
  if (channels !== -1)
    cliParams.addParam({ flag: '-n', value: channels.toString() });

  // Queue, buffer strategy and underrun behaviour
  addBufferParams(cliParams, params);

  // The bitrate (defaults 16)
  cliParams.addParam({ flag: '-b', value: bitRate.toString() });

  // Add the overflow limiting on both incoming and outgoing audio
  cliParams.addParam({ flag: '-O', value: 'io' });

  // Packet Redundancy to avoid glitches with packet losses (defaults 1)
  cliParams.addParam({ flag: '-r', value: redundancy.toString() });

  // Define the client's name
  cliParams.addParam({ flag: '-J', value: clientName });

  // The name this client gets in Jack on the hub server
  cliParams.addParam({ flag: '-K', value: remoteName });

  // Sets the compressor
  if (compressor) cliParams.addParam({ flag: '-f', value: `"i:c, o:c"` });

  // If we don't want to connect the default audio ports
  if (!connectDefaultAudioPorts) cliParams.addParam({ flag: '-D' });

  // Sets the local port
  cliParams.addParam({ flag: '-B', value: localPort.toString() });

  // Sets the remote port
  cliParams.addParam({ flag: '-P', value: remotePort.toString() });

  // Sets the receive channels
  cliParams.addParam({
    flag: '--receivechannels',
    value: receiveChannels.toString(),
  });

  // Sets the send channels
  cliParams.addParam({
    flag: '--sendchannels',
    value: sendChannels.toString(),
  });

  addCommonTrailingParams(cliParams, params);

  return cliParams;
};

/**
 * The arguments a P2P server and a P2P client have in common
 */
const addP2PParams = (
  cliParams: CLIParams,
  params: JacktripP2PClientParams,
  remotePort?: number
) => {
  const {
    clientName = JACKTRIP_DEFAULT_CLIENT_NAME,
    channels = 2,
    bitRate = BitRate.Sixteen,
    redundancy = 1,
    sendChannels = 2,
    receiveChannels = 2,
    localPort = 4464,
    connectDefaultAudioPorts = true,
  } = params;

  if (!validateBitRate(bitRate)) throw new BitRateNotValidException();

  // Define the amount of channels (defaults 2)
  if (channels !== -1)
    cliParams.addParam({ flag: '-n', value: channels.toString() });

  // Queue, buffer strategy and underrun behaviour
  addBufferParams(cliParams, params);

  // The bitrate (defaults 16)
  cliParams.addParam({ flag: '-b', value: bitRate.toString() });

  // Packet Redundancy to avoid glitches with packet losses (defaults 1)
  cliParams.addParam({ flag: '-r', value: redundancy.toString() });

  // Define the client's name
  cliParams.addParam({ flag: '-J', value: clientName });

  // Sets the local port
  cliParams.addParam({ flag: '-B', value: localPort.toString() });

  // Sets the remote port
  if (remotePort !== undefined)
    cliParams.addParam({ flag: '-P', value: remotePort.toString() });

  // If we don't want to connect the default audio ports
  if (!connectDefaultAudioPorts) cliParams.addParam({ flag: '-D' });

  // Sets the receive channels
  cliParams.addParam({
    flag: '--receivechannels',
    value: receiveChannels.toString(),
  });

  // Sets the send channels
  cliParams.addParam({
    flag: '--sendchannels',
    value: sendChannels.toString(),
  });

  addCommonTrailingParams(cliParams, params);
};

/**
 * Arguments for a Jacktrip P2P Server
 */
export const buildJacktripP2PServerArgs = (
  params: JacktripP2PServerParams
): CLIParams => {
  const cliParams = new CLIParams();

  // P2P server mode
  cliParams.addParam({ flag: '-s' });

  addP2PParams(cliParams, params);

  return cliParams;
};

/**
 * Arguments for a Jacktrip P2P Client
 */
export const buildJacktripP2PClientArgs = (
  params: JacktripP2PClientParams
): CLIParams => {
  const { host = 'localhost', remotePort = 4464 } = params;
  const cliParams = new CLIParams();

  // P2P client mode
  cliParams.addParam({ flag: '-c', value: host });

  addP2PParams(cliParams, params, remotePort);

  return cliParams;
};
