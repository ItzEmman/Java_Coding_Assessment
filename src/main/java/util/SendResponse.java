package util;

import com.fasterxml.jackson.databind.ObjectMapper;
import model.response.Response;

import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

public class SendResponse {
    public static void sendResponse(HttpServletResponse response, Response jresponse) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        ObjectMapper mapper = new ObjectMapper();
        String json = mapper.writeValueAsString(jresponse);

        response.getWriter().write(json);
        response.getWriter().flush();
    }
}