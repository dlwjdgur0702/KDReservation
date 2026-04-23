package com.team_tree.urmole.global.common.util;

import java.net.URI;

public class NetworkUtil {
    public static String extractDomain(String url) {
        return URI.create(url).getHost();
    }
}
