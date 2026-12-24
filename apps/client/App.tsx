import { mount, View } from "nsh";
import { Window } from "nsh/desktop";
import { Root } from "./core/Root";
import "./assets/fonts/Inter-400.woff2";
import "./assets/fonts/InstrumentSerif-400.woff2";
import "./assets/fonts/InstrumentSerif-400Italic.woff2";

function App() {
  return (
    <View class="flex-1 bg-background font-sans">
      <Root />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <App />
  </Window>
));
