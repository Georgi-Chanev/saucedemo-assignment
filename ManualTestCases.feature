Feature: SauceDemo purchase flow
  As a customer of SauceDemo
  I want to log in, select products and complete a purchase
  So that I can receive my order

  Background:
    Given the user opens "https://www.saucedemo.com/"

  # ---------------------------------------------------------------
  # POSITIVE SCENARIO
  # ---------------------------------------------------------------
  @positive
  Scenario: Successful purchase of a single product
    When the user logs in with username "standard_user" and password "secret_sauce"
    Then the "Products" page is displayed with 6 products
    When the user clicks "Add to cart" for the product "Sauce Labs Backpack"
    Then the button of the product changes to "Remove"
    And the cart badge shows "1"
    When the user clicks the cart icon
    Then the "Your Cart" page is displayed
    And the cart contains "Sauce Labs Backpack" with quantity "1" and price "$29.99"
    When the user clicks "Checkout"
    Then the "Checkout: Your Information" page is displayed
    When the user enters first name "John", last name "Doe" and Zip/Postal Code "1000"
    And the user clicks "Continue"
    Then the "Checkout: Overview" page is displayed
    And the overview lists the product "Sauce Labs Backpack" with price "$29.99"
    And the payment information is "SauceCard #31337"
    And the shipping information is "Free Pony Express Delivery!"
    And the item total is "$29.99", the tax is "$2.40" and the total is "$32.39"
    When the user clicks "Finish"
    Then the "Checkout: Complete!" page is displayed
    And the message "Thank you for your order!" is displayed
    And the message "Your order has been dispatched, and will arrive just as fast as the pony can get there!" is displayed
    And the cart badge is not displayed
    When the user clicks "Back Home"
    Then the "Products" page is displayed
    And every product shows the "Add to cart" button
    When the user opens the menu and clicks "Logout"
    Then the Login page is displayed

  # ---------------------------------------------------------------
  # NEGATIVE SCENARIO 1 - login with a locked out user
  # ---------------------------------------------------------------
  @negative
  Scenario: Login fails for a locked out user
    When the user logs in with username "locked_out_user" and password "secret_sauce"
    Then the user stays on the Login page
    And the error message "Epic sadface: Sorry, this user has been locked out." is displayed

  # ---------------------------------------------------------------
  # NEGATIVE SCENARIO 2 - checkout with missing required data
  # ---------------------------------------------------------------
  @negative
  Scenario Outline: Checkout fails when required information is missing
    Given the user is logged in with username "standard_user" and password "secret_sauce"
    And the user has added the product "Sauce Labs Bike Light" to the cart
    And the user is on the "Checkout: Your Information" page
    When the user enters first name "<first_name>", last name "<last_name>" and Zip/Postal Code "<postal_code>"
    And the user clicks "Continue"
    Then the user stays on the "Checkout: Your Information" page
    And the error message "<error_message>" is displayed

    Examples:
      | first_name | last_name | postal_code | error_message                  |
      |            | Doe       | 1000        | Error: First Name is required  |
      | John       |           | 1000        | Error: Last Name is required   |
      | John       | Doe       |             | Error: Postal Code is required |

  # ---------------------------------------------------------------
  # NEGATIVE SCENARIO 3 (extra) - checkout with an empty cart
  # Found during exploratory testing, see BugReport.md
  # NOTE: The expected result is the correct behaviour. The application
  # currently FAILS this scenario (it allows a $0.00 order).
  # ---------------------------------------------------------------
  @negative @known-bug
  Scenario: Checkout is not allowed when the cart is empty
    Given the user is logged in with username "standard_user" and password "secret_sauce"
    And the cart is empty and the cart badge is not displayed
    When the user clicks the cart icon
    Then the "Your Cart" page is displayed with no products
    When the user clicks "Checkout"
    Then the user is not taken to the "Checkout: Your Information" page
    And a message that the cart is empty is displayed

  # ---------------------------------------------------------------
  # EDGE-CASE SCENARIO - maximum number of products in the cart
  # ---------------------------------------------------------------
  @edge
  Scenario: Cart handles adding all products and removing them one by one
    Given the user is logged in with username "standard_user" and password "secret_sauce"
    When the user clicks "Add to cart" for all 6 products
    Then the cart badge shows "6"
    When the user clicks the cart icon
    Then the cart contains 6 products, each with quantity "1"
    When the user clicks "Remove" for each product one by one
    Then the "Your Cart" page shows no products
    And the cart badge is not displayed
    When the user clicks "Continue Shopping"
    Then the "Products" page is displayed
    And every product shows the "Add to cart" button

  # ---------------------------------------------------------------
  # NEGATIVE - invalid or missing login credentials
  # ---------------------------------------------------------------
  @negative
  Scenario Outline: Login fails with invalid or missing credentials
    When the user logs in with username "<username>" and password "<password>"
    Then the user stays on the Login page
    And the error message "<error_message>" is displayed

    Examples:
      | username      | password     | error_message                                                             |
      |               | secret_sauce | Epic sadface: Username is required                                        |
      | standard_user |              | Epic sadface: Password is required                                        |
      | standard_user | wrong_pass   | Epic sadface: Username and password do not match any user in this service |
      | wrong_user    | secret_sauce | Epic sadface: Username and password do not match any user in this service |

  # ---------------------------------------------------------------
  # NEGATIVE - direct access to the inventory page without login
  # ---------------------------------------------------------------
  @negative
  Scenario: Products page cannot be opened without logging in
    When the user opens "https://www.saucedemo.com/inventory.html" directly without logging in
    Then the user is redirected to the Login page
    And the error message "Epic sadface: You can only access '/inventory.html' when you are logged in." is displayed

  # ---------------------------------------------------------------
  # POSITIVE - sorting of products
  # ---------------------------------------------------------------
  @positive
  Scenario Outline: Products can be sorted
    Given the user is logged in with username "standard_user" and password "secret_sauce"
    When the user selects the sort option "<sort_option>"
    Then the products are ordered by "<order>"

    Examples:
      | sort_option         | order                     |
      | Name (A to Z)       | name ascending            |
      | Name (Z to A)       | name descending           |
      | Price (low to high) | price ascending           |
      | Price (high to low) | price descending          |