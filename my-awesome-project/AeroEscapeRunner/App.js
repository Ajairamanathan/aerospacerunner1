import React, { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SPACESHIP_WIDTH = 40;
const SPACESHIP_HEIGHT = 50;
const MOVE_SPEED = 18;
const ASTEROID_SIZE = 28;
const ASTEROID_SPEED = 6;
const GAME_HEIGHT = SCREEN_HEIGHT * 0.8;
const SPACESHIP_Y = GAME_HEIGHT - 70;
const HIGH_SCORE_KEY = 'AERO_ESCAPE_HIGH_SCORE';

const getRandomAsteroidX = () => Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE);

const checkCollision = (shipX, shipY, asteroidX, asteroidY) => {
  const shipRight = shipX + SPACESHIP_WIDTH;
  const shipBottom = shipY + SPACESHIP_HEIGHT;
  const asteroidRight = asteroidX + ASTEROID_SIZE;
  const asteroidBottom = asteroidY + ASTEROID_SIZE;

  return shipX < asteroidRight && shipRight > asteroidX && shipY < asteroidBottom && shipBottom > asteroidY;
};

export default function App() {
  const [spaceshipX, setSpaceshipX] = useState((SCREEN_WIDTH - SPACESHIP_WIDTH) / 2);
  const [asteroidX, setAsteroidX] = useState(getRandomAsteroidX());
  const [asteroidY, setAsteroidY] = useState(0);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const spaceshipXRef = useRef(spaceshipX);
  const asteroidXRef = useRef(asteroidX);
  const highScoreRef = useRef(0);

  useEffect(() => {
    spaceshipXRef.current = spaceshipX;
  }, [spaceshipX]);

  useEffect(() => {
    asteroidXRef.current = asteroidX;
  }, [asteroidX]);

  useEffect(() => {
    const loadHighScore = async () => {
      try {
        const savedValue = await AsyncStorage.getItem(HIGH_SCORE_KEY);
        if (savedValue !== null) {
          const parsedValue = Number(savedValue);
          setHighScore(parsedValue);
          highScoreRef.current = parsedValue;
        }
      } catch (error) {
        console.warn('Could not load high score', error);
      }
    };

    loadHighScore();
  }, []);

  const updateHighScore = (nextScore) => {
    if (nextScore > highScoreRef.current) {
      highScoreRef.current = nextScore;
      setHighScore(nextScore);
      AsyncStorage.setItem(HIGH_SCORE_KEY, String(nextScore)).catch(() => {});
    }
  };

  const resetGame = () => {
    setGameOver(false);
    setScore(0);
    setSpaceshipX((SCREEN_WIDTH - SPACESHIP_WIDTH) / 2);
    setAsteroidX(getRandomAsteroidX());
    setAsteroidY(0);
  };

  const moveLeft = () => {
    setSpaceshipX((prev) => {
      const nextPosition = prev - MOVE_SPEED;
      return nextPosition < 0 ? 0 : nextPosition;
    });
  };

  const moveRight = () => {
    setSpaceshipX((prev) => {
      const nextPosition = prev + MOVE_SPEED;
      const maxRight = SCREEN_WIDTH - SPACESHIP_WIDTH;
      return nextPosition > maxRight ? maxRight : nextPosition;
    });
  };

  useEffect(() => {
    if (gameOver) {
      return undefined;
    }

    const gameLoop = setInterval(() => {
      setAsteroidY((prevY) => {
        const nextY = prevY + ASTEROID_SPEED;

        const hasCollision = checkCollision(spaceshipXRef.current, SPACESHIP_Y, asteroidXRef.current, nextY);
        if (hasCollision) {
          setGameOver(true);
          return prevY;
        }

        if (nextY >= GAME_HEIGHT - ASTEROID_SIZE) {
          setScore((prevScore) => {
            const nextScore = prevScore + 1;
            updateHighScore(nextScore);
            return nextScore;
          });
          setAsteroidX(getRandomAsteroidX());
          return 0;
        }

        return nextY;
      });
    }, 16);

    return () => clearInterval(gameLoop);
  }, [gameOver]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Score: {score}</Text>
        <Text style={styles.headerText}>High Score: {highScore}</Text>
      </View>

      <View style={styles.gameArea}>
        <View style={[styles.spaceshipContainer, { left: spaceshipX }]}>
          <View style={styles.cockpit} />
          <View style={styles.mainBody} />
          <View style={styles.leftWing} />
          <View style={styles.rightWing} />
        </View>

        <View style={[styles.asteroid, { left: asteroidX, top: asteroidY }]} />

        {gameOver && (
          <View style={styles.overlay}>
            <Text style={styles.gameOverText}>Game Over</Text>
            <Text style={styles.finalScoreText}>Final Score: {score}</Text>
            <TouchableOpacity style={styles.restartButton} onPress={resetGame}>
              <Text style={styles.restartButtonText}>Restart Game</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.controlArea}>
        <TouchableOpacity style={styles.button} onPress={moveLeft}>
          <Text style={styles.buttonText}>Move Left</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={moveRight}>
          <Text style={styles.buttonText}>Move Right</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d1117',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 8,
    backgroundColor: '#161b22',
  },
  headerText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gameArea: {
    flex: 4,
    position: 'relative',
    backgroundColor: '#0d1117',
  },
  spaceshipContainer: {
    width: SPACESHIP_WIDTH,
    height: SPACESHIP_HEIGHT,
    position: 'absolute',
    bottom: 20,
  },
  mainBody: {
    width: 20,
    height: 40,
    backgroundColor: '#58a6ff',
    position: 'absolute',
    left: 10,
    top: 10,
    borderRadius: 4,
  },
  cockpit: {
    width: 10,
    height: 15,
    backgroundColor: '#ff7b72',
    position: 'absolute',
    left: 15,
    top: 0,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  leftWing: {
    width: 10,
    height: 20,
    backgroundColor: '#8b949e',
    position: 'absolute',
    left: 0,
    bottom: 0,
    borderTopLeftRadius: 10,
  },
  rightWing: {
    width: 10,
    height: 20,
    backgroundColor: '#8b949e',
    position: 'absolute',
    right: 0,
    bottom: 0,
    borderTopRightRadius: 10,
  },
  asteroid: {
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    position: 'absolute',
    backgroundColor: '#d97706',
    borderRadius: ASTEROID_SIZE / 2,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameOverText: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  finalScoreText: {
    color: '#ffffff',
    fontSize: 20,
    marginBottom: 16,
  },
  restartButton: {
    backgroundColor: '#238636',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  restartButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  controlArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#161b22',
    borderTopWidth: 1,
    borderTopColor: '#30363d',
  },
  button: {
    backgroundColor: '#238636',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});


