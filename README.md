# LMD GHOST Simulator

A visual simulator for the LMD GHOST (Latest Message Driven Greediest Heaviest Observed SubTree) fork choice algorithm used in Ethereum post-merge.

## Features

- Interactive block tree visualization
- Validator management and monitoring
- Real-time fork choice calculation
- Vote weight visualization

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

- `src/core/` - Core LMD GHOST algorithm implementation
- `src/components/` - React components for UI
- `src/state/` - Application state management
- `src/contexts/` - React contexts (theme, etc.)

## Learn More

See `VOTE_WEIGHT_EXPLANATION.md` for detailed information about how vote weights are calculated in LMD GHOST.

### Contribution

- Contributions and suggestions are welcome. Feel free to create a pull recreate or open an issue.
