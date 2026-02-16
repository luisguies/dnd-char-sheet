import 'package:socket_io_client/socket_io_client.dart' as io;

const String kApiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://localhost:4000',
);

io.Socket? _socket;

io.Socket getSocket({String? token}) {
  if (_socket?.connected == true) return _socket!;
  _socket = io.io(
    kApiBaseUrl,
    io.OptionBuilder()
        .setTransports(['websocket', 'polling'])
        .setAuth({'token': token})
        .build(),
  );
  return _socket!;
}

void disconnectSocket() {
  _socket?.disconnect();
  _socket = null;
}

void joinCampaignRoom(String campaignId, String token) {
  getSocket(token: token).emit('campaign:join', {'campaignId': campaignId});
}
