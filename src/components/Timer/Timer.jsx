import React from "react";
import { CountdownCircleTimer } from "react-countdown-circle-timer";

export default function Timer({ handleTimeOut, currentQuestion, disableOption }) {
  return (
    <div style={{ display: "flex" }}>
      <CountdownCircleTimer
        key={currentQuestion}        // extra safety: remounts inner timer too
        isPlaying={!disableOption}   // pause when user already answered
        duration={15}
        colors={[["#2ecc71"]]}
        strokeWidth={1}
        size={60}
        onComplete={() => {
          // only trigger timeout if user hasn't answered yet
          if (!disableOption) handleTimeOut();
          // return [shouldRepeat, delay] — here we don't want to repeat
          return [false, 0];
        }}
      >
        {({ remainingTime }) => (
          <div className="time-wrapper">
            <div className="time">{remainingTime}</div>
          </div>
        )}
      </CountdownCircleTimer>
    </div>
  );
}
