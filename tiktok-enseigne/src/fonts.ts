import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { continueRender, delayRender } from "remotion";

const handle = delayRender("Chargement des polices");
Promise.all([
  document.fonts.load("600 40px Montserrat", "Éé€"),
  document.fonts.load("800 80px Montserrat", "Éé€"),
  document.fonts.load("900 200px Montserrat", "0123456789"),
  document.fonts.load("500 30px 'JetBrains Mono'"),
  document.fonts.load("700 30px 'JetBrains Mono'"),
])
  .then(() => continueRender(handle))
  .catch(() => continueRender(handle));
