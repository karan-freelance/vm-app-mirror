import {
  parseClientMessage,
  sendJson,
} from '../stt-gateway/src/websocket/protocol';

describe('stt-gateway protocol', () => {
  it('parses start and end control messages', () => {
    expect(
      parseClientMessage(
        JSON.stringify({type: 'start', token: 'abc', language: 'en-US'}),
      ),
    ).toEqual({type: 'start', token: 'abc', language: 'en-US'});

    expect(parseClientMessage(JSON.stringify({type: 'end'}))).toEqual({
      type: 'end',
    });
  });

  it('rejects invalid control messages', () => {
    expect(parseClientMessage('not-json')).toBeNull();
    expect(parseClientMessage(JSON.stringify({type: 'noop'}))).toBeNull();
  });

  it('serializes server messages', () => {
    const sent: string[] = [];
    sendJson(data => sent.push(data), {
      type: 'interim',
      transcript: 'hello',
    });

    expect(JSON.parse(sent[0])).toEqual({
      type: 'interim',
      transcript: 'hello',
    });
  });
});
