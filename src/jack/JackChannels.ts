import { spawnSync } from 'child_process';
import { ChannelConnection } from '../interfaces';
import { getJackPaths } from './JackPaths';

/**
 * Get all current connection
 * @returns
 */
const getConnections = (): {
  source: string;
  destinations: string[];
}[] => {
  // Get some information to work with
  const jackPaths = getJackPaths();

  // Get the connections
  const result = spawnSync(jackPaths.jackLsp, ['-c']);
  const output = result.stdout.toString().split('\n');

  // Get all connections
  const connections: { source: string; destinations: string[] }[] = [];
  for (let i = 0; i < output.length - 1; i += 1) {
    const source = output[i].trim();
    const destinations = [];
    let y = 1;
    while (output[i + y]?.startsWith(' ')) {
      destinations.push(output[i + y].trim());
      y += 1;
    }
    i += y - 1;
    connections.push({ source, destinations });
  }

  return connections;
};

/**
 * Check if we have a certain connection
 * @param source
 * @param destination
 * @returns
 */
export const hasConnection = ({ source, destination }: ChannelConnection) => {
  // get all the connections
  const connections = getConnections();

  // find source
  const connection = connections.find(
    ({ source: currentSource }) => source === currentSource
  );

  // check if destination exists
  return connection?.destinations.includes(destination);
};

const MAX_TRIES = 5;
const RETRY_DELAY_MS = 500;

const delay = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Runs a jack command until the connection is in the wanted state
 * @returns true when the wanted state is reached, false after the last try
 */
const changeConnection = async (
  jackCommand: string,
  { source, destination }: ChannelConnection,
  shouldBeConnected: boolean,
  currentTry: number
): Promise<boolean> => {
  const isInWantedState = () =>
    Boolean(hasConnection({ source, destination })) === shouldBeConnected;

  for (let attempt = currentTry; attempt <= MAX_TRIES; attempt += 1) {
    spawnSync(jackCommand, [source, destination]);
    if (isInWantedState()) return true;

    // Jack sometimes needs a moment before the change is visible
    // eslint-disable-next-line no-await-in-loop
    await delay(RETRY_DELAY_MS);
    if (isInWantedState()) return true;
  }
  return false;
};

/**
 * Connect a source and destination channel in Jack
 *
 * @param param0 ChannelConnection
 * @returns true when the channels are connected
 */
export const connectChannel = (
  channelConnection: ChannelConnection,
  currentTry = 0
): Promise<boolean> =>
  changeConnection(
    getJackPaths().jackConnect,
    channelConnection,
    true,
    currentTry
  );

/**
 * Disconnect a source and destination channel in Jack
 *
 * @param param0 ChannelConnection
 * @returns true when the channels are disconnected
 */
export const disconnectChannel = (
  channelConnection: ChannelConnection,
  currentTry = 0
): Promise<boolean> =>
  changeConnection(
    getJackPaths().jackDisconnect,
    channelConnection,
    false,
    currentTry
  );
