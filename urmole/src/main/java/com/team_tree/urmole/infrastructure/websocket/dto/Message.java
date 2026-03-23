package com.team_tree.urmole.infrastructure.websocket.dto;

import lombok.Data;

@Data
public class Message {
    private String sender;
    private String content;    
}
