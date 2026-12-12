import { SpotifyActions, SpotifyContext, SpotifyDevice, TrackObject } from "./spotify-objects.model";

export interface ApiTokenResponse {
  access_token: string,
  token_type: 'Bearer',
  expires_in: number
}

export interface PlaybackStateResponse {
  device: SpotifyDevice,
  repeat_state: string,
  shuffle_state: boolean,
  context: SpotifyContext | null,
  timestamp: number,
  progress_ms: number,
  is_playing: boolean,
  item: TrackObject;
  currently_playing_type: string,
  actions: SpotifyActions
}

export interface PlaylistResponse {
  description: string | null,
  items: {
    total: number
  }
}

export interface QueueResponse {
  currently_playing: TrackObject,
  queue?: TrackObject[]
}

export interface SnapshotPostOperationResponse {
  snapshot_id: string
}

