# Core Workflows

## Primary Game Flow
```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant GameEngine
    participant Environment
    participant Audio
    participant Storage
    
    Player->>UI: Select Environment
    UI->>GameEngine: Initialize Game
    GameEngine->>Environment: Load Environment Config
    Environment-->>GameEngine: Return Mechanics & Theme
    GameEngine->>Audio: Set Environment Audio
    GameEngine->>Storage: Load Previous Session
    
    loop Game Round
        Player->>UI: Swipe Down (Draw Card)
        UI->>GameEngine: Process Draw Action
        GameEngine->>GameEngine: Update Hand & Score
        GameEngine->>Environment: Check Rescue Conditions
        alt Rescue Triggered
            Environment->>GameEngine: Execute Rescue Mechanic
            GameEngine->>Audio: Play Rescue Sound
            GameEngine->>UI: Animate Rescue Effect
        end
        GameEngine->>UI: Update Game State Display
        
        Player->>UI: Swipe Up (Discard Card)
        UI->>GameEngine: Process Discard Action
        GameEngine->>GameEngine: Remove Card from Hand
        
        GameEngine->>Environment: Check Victory Conditions
        alt Victory Achieved
            Environment->>GameEngine: Trigger Victory
            GameEngine->>Audio: Play Victory Sound
            GameEngine->>UI: Show Victory Animation
            GameEngine->>Storage: Save Game Progress
        end
    end
```

## Environment Switching Workflow
```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant GameEngine
    participant CurrentEnv
    participant NewEnv
    participant Storage
    
    Player->>UI: Request Environment Switch
    UI->>GameEngine: Pause Current Game
    GameEngine->>Storage: Save Current State
    GameEngine->>CurrentEnv: Cleanup Resources
    CurrentEnv-->>GameEngine: Cleanup Complete
    
    GameEngine->>NewEnv: Initialize New Environment
    NewEnv-->>GameEngine: Return Config & Theme
    GameEngine->>UI: Update Theme & Layout
    UI-->>Player: Show New Environment
    
    GameEngine->>GameEngine: Reset Game State
    GameEngine->>Storage: Save Environment Preference
```
