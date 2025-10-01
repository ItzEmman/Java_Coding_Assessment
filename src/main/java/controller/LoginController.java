package controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import model.authentication.LoginModel;
import model.response.Response;
import util.MessageKeys;
import util.MessageLoader;
import util.SendResponse;

import javax.servlet.RequestDispatcher;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.File;
import java.io.IOException;
import java.util.List;

@WebServlet("/login")
public class LoginController extends HttpServlet {
    private static final String File_Path = "C:\\Git\\Java_Coding_Assessment\\Java_Coding_Assessment\\src\\main\\data\\user.json";

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException, ServletException {
        RequestDispatcher requestDispatcher = request.getRequestDispatcher("/pages/authentication/login.html");
        requestDispatcher.forward(request, response);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String username = request.getParameter("username");
        String password = request.getParameter("password");

        System.out.println("Received username: " + username);
        System.out.println("Received password: " + password);

        ObjectMapper mapper = new ObjectMapper();
        List<LoginModel> findUser;

        try {
            findUser = mapper.readValue(new File(File_Path), new TypeReference<List<LoginModel>>() {});
        } catch (IOException e) {
            e.printStackTrace();
            SendResponse.sendResponse(response, new Response(MessageKeys.FAILED, "Error reading user data"));
            return;
        }

        System.out.println("Loaded users:");
        for (LoginModel user : findUser) {
            System.out.println("Username: " + user.getUsername() + ", Password: " + user.getPassword());
        }

        String inputUsername = username.trim().toLowerCase();
        String inputPassword = password.trim();

        boolean found = findUser.stream()
                .anyMatch(user -> {
                    String storedUsername = user.getUsername().trim().toLowerCase();
                    String storedPassword = user.getPassword().trim();
                    boolean match = storedUsername.equals(inputUsername) && storedPassword.equals(inputPassword);
                    System.out.println("Comparing: " + storedUsername + " vs " + inputUsername);
                    System.out.println("Password: " + storedPassword + " vs " + inputPassword);
                    System.out.println("Match: " + match);
                    return match;
                });

        if (found) {
            SendResponse.sendResponse(response, new Response(MessageKeys.SUCCESS_LOGIN, MessageLoader.get(MessageKeys.SUCCESS_LOGIN)));
        } else {
            SendResponse.sendResponse(response, new Response(MessageKeys.FAILED, MessageLoader.get(MessageKeys.FAILED)));
        }
    }
}
