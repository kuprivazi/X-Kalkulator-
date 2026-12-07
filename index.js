import React from 'react';
import { ScrollView, Text } from 'react-native';
import { registerRootComponent } from 'expo';

const ErrorView = ({ err }) => (
  <ScrollView
    style={{ flex: 1, backgroundColor: '#fff' }}
    contentContainerStyle={{ padding: 24, paddingTop: 60 }}
  >
    <Text style={{ color: 'red', fontSize: 13 }}>
      {String((err && err.stack) || err)}
    </Text>
  </ScrollView>
);

class Boundary extends React.Component {
  state = { err: null };
  static getDerivedStateFromError(err) {
    return { err };
  }
  render() {
    if (this.state.err) return <ErrorView err={this.state.err} />;
    return this.props.children;
  }
}

let Inner;
try {
  Inner = require('./App').default;
} catch (e) {
  Inner = () => <ErrorView err={e} />;
}

function Root() {
  return (
    <Boundary>
      <Inner />
    </Boundary>
  );
}

registerRootComponent(Root);
